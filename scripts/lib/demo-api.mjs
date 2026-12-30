// The CMS stand-in's core: just enough of Sanity's HTTP API for the real Studio and the site build to run with no
// Sanity project. Login, the current user and project, permissions, documents (real GROQ queries, fetch, listen,
// mutate, publish), image and PDF uploads. Web-standard only (Request → Response, Web Crypto, no Node modules), so
// the same code runs in two places:
//   - scripts/studio-demo.mjs: a local Node server (npm run studio:demo, npm run test:cms);
//   - scripts/cms-preview/sw.js: a service worker in the visitor's browser, for the public /cms-preview/ page.
// The same stand-in as the New Iron and BHCA sites' scripts/studio-demo.mjs, with PDF uploads added.
import { parse, evaluate } from 'groq-js';
// Sanity's own text patches (the Studio sends typing as diff-match-patch), from the Studio's dependencies
import { applyPatches, parsePatch } from '../../studio/node_modules/@sanity/diff-match-patch/dist/index.js';

const hex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
export const rev = () => hex(crypto.getRandomValues(new Uint8Array(8)));
export const sha1 = async (bytes) => hex(new Uint8Array(await crypto.subtle.digest('SHA-1', bytes)));
const now = () => new Date().toISOString();

/** An image's width and height from its first bytes (PNG, JPEG, GIF, WebP); null if it isn't one of those. */
export function imageSize(u8) {
  const v = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const ascii = (a, b) => String.fromCharCode(...u8.subarray(a, b));
  if (u8.length > 24 && v.getUint32(0) === 0x89504e47) return { format: 'png', width: v.getUint32(16), height: v.getUint32(20) };
  if (u8.length > 10 && ascii(0, 3) === 'GIF') return { format: 'gif', width: v.getUint16(6, true), height: v.getUint16(8, true) };
  if (u8.length > 30 && ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') {
    const kind = ascii(12, 16);
    const u24 = (o) => u8[o] | (u8[o + 1] << 8) | (u8[o + 2] << 16);
    if (kind === 'VP8X') return { format: 'webp', width: 1 + u24(24), height: 1 + u24(27) };
    if (kind === 'VP8L') {
      const b = v.getUint32(21, true);
      return { format: 'webp', width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
    }
    return { format: 'webp', width: v.getUint16(26, true) & 0x3fff, height: v.getUint16(28, true) & 0x3fff };
  }
  if (u8[0] === 0xff && u8[1] === 0xd8) {
    for (let i = 2; i + 9 < u8.length; ) {
      if (u8[i] !== 0xff) return null;
      const marker = u8[i + 1];
      const len = v.getUint16(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { format: 'jpeg', width: v.getUint16(i + 7), height: v.getUint16(i + 5) };
      i += 2 + len;
    }
  }
  return null;
}

export const DEMO_USER = { id: 'pdemo', name: 'Bill', email: 'editor@hcrm.net', profileImage: null, role: 'administrator', roles: [{ name: 'administrator', title: 'Administrator' }], provider: 'google' };
export const DEMO_PROJECT = 'demo';
export const DEMO_TOKEN = 'demo-session-token-0123456789abcdef0123456789';

/**
 * @param {object} o
 * @param {object[]} o.docs            the dataset to start from (the seed, or a saved copy)
 * @param {(name: string) => string} o.loginUrl   where each sign-in button goes
 * @param {(bytes: Uint8Array, name: string, type: string) => Promise<string>} o.saveUpload   stores an upload, answers its URL
 * @param {(docs: object[]) => void} [o.onChange]  called after every change (the preview saves a copy)
 * @param {string} [o.projectName]
 * @param {number} [o.liveStreams]   listen streams kept open (the rest say hello and close); see listen()
 * @param {number} [o.streamMs]      how long a kept-open stream lives before it closes and the Studio reconnects
 * @param {boolean} [o.log]
 */
export function createDemoApi({ docs: start, loginUrl, saveUpload, onChange = () => {}, projectName = 'HCRM Website (demo)', liveStreams = 4, streamMs = Infinity, log = false }) {
  let docs = start.map((d) => ({ _createdAt: now(), _updatedAt: now(), _rev: rev(), ...d }));
  const listeners = new Set();
  const LIVE_STREAMS = liveStreams;
  let openStreams = 0;
  // each open stream's "close now" (retire()), and whether new streams are still kept open
  const closers = new Set();
  let retired = false;

  /* ---------- mutations (enough for editing in the Studio: create, patch set/unset/inc/insert/diffMatchPatch, delete) ---------- */
  const byId = (id) => docs.find((d) => d._id === id);
  const put = (doc) => {
    const d = { ...doc, _updatedAt: now(), _rev: rev(), _createdAt: doc._createdAt || now() };
    docs = docs.filter((x) => x._id !== d._id).concat(d);
    return d;
  };
  const keysOf = (p) => p.replace(/\[_key=="([^"]+)"\]/g, '.@$1').replace(/\[(\d+)\]/g, '.$1').split('.');
  const getPath = (obj, p) => keysOf(p).reduce((o, k) => (o == null ? undefined : k.startsWith('@') && Array.isArray(o) ? o.find((x) => x?._key === k.slice(1)) : o[k]), obj);
  const setPath = (obj, p, val, unset) => {
    const keys = keysOf(p);
    let o = obj;
    for (let i = 0; i < keys.length - 1; i++) {
      let k = keys[i];
      if (k.startsWith('@') && Array.isArray(o)) k = o.findIndex((x) => x?._key === k.slice(1));
      if (o[k] == null) o[k] = /^\d+$|^@/.test(keys[i + 1]) ? [] : {};
      o = o[k];
    }
    let last = keys.at(-1);
    if (last.startsWith('@') && Array.isArray(o)) last = o.findIndex((x) => x?._key === last.slice(1));
    if (unset) Array.isArray(o) ? o.splice(last, 1) : delete o[last];
    else o[last] = val;
  };
  function mutate(list) {
    const results = [];
    for (const m of list) {
      const [op, body] = Object.entries(m)[0];
      if (op === 'create' || op === 'createOrReplace' || (op === 'createIfNotExists' && !byId(body._id))) results.push(put({ ...body, _id: body._id || crypto.randomUUID() }));
      else if (op === 'delete') {
        docs = docs.filter((d) => d._id !== body.id);
        results.push({ _id: body.id, operation: 'delete' });
      } else if (op === 'patch') {
        const base = structuredClone(byId(body.id) || { _id: body.id });
        for (const [p, v] of Object.entries(body.set || {})) setPath(base, p, v);
        for (const [p, v] of Object.entries(body.setIfMissing || {})) if (getPath(base, p) === undefined) setPath(base, p, v);
        for (const p of body.unset || []) setPath(base, p, null, true);
        for (const [p, v] of Object.entries(body.inc || {})) setPath(base, p, (getPath(base, p) || 0) + v);
        for (const [p, v] of Object.entries(body.diffMatchPatch || {})) setPath(base, p, applyPatches(parsePatch(v), String(getPath(base, p) ?? ''))[0]);
        if (body.insert) {
          const { items, ...where } = body.insert;
          const [pos, sel] = Object.entries(where)[0];
          const arrPath = sel.replace(/\[[^\]]*\]$/, '');
          const arr = getPath(base, arrPath) || [];
          const idx = sel.match(/\[(-?\d+)\]$/)?.[1];
          const i = idx === undefined ? arr.length : (Number(idx) + arr.length) % arr.length || (Number(idx) < 0 ? arr.length - 1 : Number(idx));
          arr.splice(pos === 'before' ? i : pos === 'after' ? i + 1 : i, pos === 'replace' ? 1 : 0, ...items);
          setPath(base, arrPath, arr);
        }
        results.push(put(base));
      }
    }
    for (const r of results) for (const l of listeners) l(r);
    if (results.length) onChange(docs);
    return results;
  }

  const groq = async (query, params, perspective) => {
    const dataset = perspective === 'published' ? docs.filter((d) => !d._id.startsWith('drafts.') && !d._id.startsWith('versions.')) : docs;
    // Sanity's full-text search (text::query) isn't in groq-js: an empty search matches everything, a typed one
    // matches the usual title fields
    query = query.replace(/\[@, _id\] match text::query\((\$\w+)\)/g, (_, v) => (params?.[v.slice(1)] ? `[title, name, question, _id] match ${v}` : 'true'));
    // groq-js wants literal numbers in slices ([0...$limit]); the Studio passes them as parameters
    for (const [k, v] of Object.entries(params || {}).sort((a, b) => b[0].length - a[0].length)) if (typeof v === 'number') query = query.split('$' + k).join(String(v));
    return (await evaluate(parse(query), { dataset, params })).get();
  };
  const GRANTS = [{ filter: '_id in path("**")', permissions: ['read', 'create', 'update', 'history', 'editHistory', 'manage'] }];
  const signedIn = (req) => (req.headers.get('authorization') || '').includes(DEMO_TOKEN);
  const cors = (req) => ({ 'access-control-allow-origin': req.headers.get('origin') || '*', 'access-control-allow-credentials': 'true', 'access-control-allow-headers': req.headers.get('access-control-request-headers') || '*', 'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS', 'access-control-max-age': '600' });
  const send = (req, status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...cors(req) } });
  const enc = new TextEncoder();

  /** A listen stream (server-sent events): hello, then each change, with a heartbeat. */
  function listen(req, url) {
    // Browsers allow six open connections per host over plain HTTP. Over the network (the Node stand-in) up to
    // LIVE_STREAMS streams stay open: the open document's own stream and the global preview stream, which the form
    // needs to be editable (without them the Studio shows "Trying to connect…" and keeps forms read-only). Any others
    // say hello and close, so document fetches always have connections left. In the browser preview there is no
    // network, so every stream stays open (liveStreams: Infinity) and the Studio never shows "Trying to connect…".
    const needed = !retired && (LIVE_STREAMS === Infinity || /document\.pair|preview\.global/.test(url.searchParams.get('tag') || '')) && openStreams < LIVE_STREAMS;
    let cleanup = () => {};
    const body = new ReadableStream({
      start(c) {
        // a stream that's needed reconnects at once when it closes (retry: 300); the others don't come back for an hour
        c.enqueue(enc.encode(`retry: ${needed ? 300 : 3600000}\nevent: welcome\ndata: ${JSON.stringify({ listenerName: rev() })}\n\n`));
        if (!needed) return void setTimeout(() => { try { c.close(); } catch {} }, 200);
        openStreams++;
        const l = (d) => c.enqueue(enc.encode(`event: mutation\ndata: ${JSON.stringify({ documentId: d._id, eventId: `${rev()}#${d._id}`, transactionId: rev(), transition: 'update', identity: DEMO_USER.id, mutations: [], result: d, resultRev: d._rev, previousRev: rev(), timestamp: now(), visibility: 'query', effects: {} })}\n\n`));
        listeners.add(l);
        const ping = setInterval(() => { try { c.enqueue(enc.encode(': ping\n\n')); } catch { cleanup(); } }, 20000);
        // streams end now and then (the preview's service worker): a worker whose streams never end never stops, so a
        // newly deployed preview could never take its place
        const close = () => { cleanup(); try { c.close(); } catch {} };
        const end = Number.isFinite(streamMs) ? setTimeout(close, streamMs) : null;
        closers.add(close);
        cleanup = () => {
          if (!listeners.delete(l)) return;
          closers.delete(close);
          clearInterval(ping);
          clearTimeout(end);
          openStreams--;
        };
      },
      cancel() { cleanup(); },
    });
    return new Response(body, { status: 200, headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', ...cors(req) } });
  }

  async function upload(req, url, kind) {
    const u8 = new Uint8Array(await req.arrayBuffer());
    const hash = await sha1(u8);
    const filename = url.searchParams.get('filename');
    if (kind === 'images') {
      const meta = imageSize(u8);
      if (!meta) return send(req, 400, { error: 'not an image (PNG, JPEG, GIF or WebP)' });
      const ext = meta.format === 'jpeg' ? 'jpg' : meta.format;
      const type = ext === 'jpg' ? 'image/jpeg' : `image/${ext}`;
      const fileUrl = await saveUpload(u8, `${hash}.${ext}`, type);
      const { width, height } = meta;
      const doc = { _id: `image-${hash}-${width}x${height}-${ext}`, _type: 'sanity.imageAsset', _createdAt: now(), _updatedAt: now(), _rev: rev(), url: fileUrl, path: `images/${DEMO_PROJECT}/production/${hash}-${width}x${height}.${ext}`, originalFilename: filename || `${hash}.${ext}`, extension: ext, mimeType: type, size: u8.length, sha1hash: hash, metadata: { dimensions: { width, height, aspectRatio: width / height } } };
      if (!byId(doc._id)) mutate([{ create: doc }]);
      return send(req, 200, { document: doc });
    }
    if (String.fromCharCode(...u8.subarray(0, 5)) !== '%PDF-') return send(req, 400, { error: 'only PDFs can be uploaded here' });
    const fileUrl = await saveUpload(u8, `${hash}.pdf`, 'application/pdf');
    const doc = { _id: `file-${hash}-pdf`, _type: 'sanity.fileAsset', _createdAt: now(), _updatedAt: now(), _rev: rev(), url: fileUrl, path: `files/${DEMO_PROJECT}/production/${hash}.pdf`, originalFilename: filename || 'document.pdf', extension: 'pdf', mimeType: 'application/pdf', size: u8.length, sha1hash: hash };
    if (!byId(doc._id)) mutate([{ create: doc }]);
    return send(req, 200, { document: doc });
  }

  /** One request to "Sanity", answered from the in-memory dataset. */
  async function handle(req) {
    const url = new URL(req.url);
    const p = url.pathname.replace(/^\/v[\w.-]+/, '');
    if (log) console.log(req.method, url.pathname + url.search.slice(0, 120));
    try {
      if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
      if (/^\/assets\/(images|files)\/[\w-]+$/.test(p) && req.method === 'POST') return await upload(req, url, p.split('/')[2]);
      if (p === '/check/cors') return send(req, 200, { result: true });
      /* sign-in: the providers on the login screen, each "sign in with…" (straight back, signed in), the session */
      if (p === '/auth/providers') return send(req, 200, { thirdPartyLogin: true, sso: { saml: false }, providers: [{ name: 'google', title: 'Google', url: loginUrl('google') }, { name: 'github', title: 'GitHub', url: loginUrl('github') }, { name: 'sanity', title: 'Email / password', url: loginUrl('sanity') }] });
      if (p === '/auth/fetch') return send(req, 200, { token: DEMO_TOKEN });
      if (p === '/auth/logout') return send(req, 200, {});
      if (p === '/users/me') return send(req, 200, signedIn(req) ? DEMO_USER : {});
      // the key-value store (editors' preferences, e.g. a date box's time zone) answers a list, like Sanity's
      if (p.startsWith('/users/me/keyvalue')) return send(req, 200, []);
      if (p.startsWith('/users/')) return send(req, 200, p.includes(',') ? p.split('/').pop().split(',').map((id) => ({ ...DEMO_USER, id })) : DEMO_USER);
      if (p === `/projects/${DEMO_PROJECT}`) return send(req, 200, { id: DEMO_PROJECT, displayName: projectName, studioHost: null, isBlocked: false, isDisabled: false, organizationId: null, metadata: {}, members: [{ id: DEMO_USER.id, role: 'administrator', roles: DEMO_USER.roles, isCurrentUser: true, isRobot: false }], features: [] });
      if (/^\/projects\/[^/]+\/datasets\/[^/]+\/acl$/.test(p)) return send(req, 200, GRANTS.map((g) => ({ ...g, config: {} })));
      if (/^\/projects\/[^/]+\/datasets$/.test(p)) return send(req, 200, [{ name: 'production', aclMode: 'private' }]);
      if (/^\/projects\/[^/]+\/features/.test(p) || p === '/features') return send(req, 200, []);
      if (/\/user-applications|\/manifests/.test(p)) return send(req, 200, []);
      if (/^\/(projects\/[^/]+\/)?(users\/me\/)?(acl|grants)/.test(p)) return send(req, 200, GRANTS);
      /* documents */
      let m = p.match(/^\/data\/query\/([\w-]+)$/);
      if (m) {
        let query = url.searchParams.get('query');
        let params = {};
        if (req.method === 'POST') ({ query, params = {} } = JSON.parse((await req.text()) || '{}'));
        else for (const [k, v] of url.searchParams) if (k.startsWith('$')) params[k.slice(1)] = JSON.parse(v);
        const t0 = Date.now();
        const result = await groq(query || 'null', params, url.searchParams.get('perspective'));
        return send(req, 200, { ms: Date.now() - t0, query, result, syncTags: [] });
      }
      m = p.match(/^\/data\/doc\/([\w-]+)\/(.+)$/);
      if (m) {
        const ids = decodeURIComponent(m[2]).split(',');
        return send(req, 200, { documents: ids.map(byId).filter(Boolean), omitted: ids.filter((id) => !byId(id)).map((id) => ({ id, reason: 'existence' })) });
      }
      m = p.match(/^\/data\/mutate\/([\w-]+)$/);
      if (m && req.method === 'POST') {
        const { mutations = [] } = JSON.parse((await req.text()) || '{}');
        // ?dryRun=true: answer as Sanity does, save nothing
        if (url.searchParams.get('dryRun') === 'true') return send(req, 200, { transactionId: rev(), results: [] });
        const results = mutate(mutations);
        return send(req, 200, { transactionId: rev(), results: results.map((r) => ({ id: r._id, operation: 'update', document: r })) });
      }
      m = p.match(/^\/data\/actions\/([\w-]+)$/);
      if (m && req.method === 'POST') {
        const { actions = [] } = JSON.parse((await req.text()) || '{}');
        for (const a of actions) {
          if (a.actionType === 'sanity.action.document.publish') {
            const draft = byId(a.draftId);
            if (draft) mutate([{ createOrReplace: { ...draft, _id: a.publishedId } }, { delete: { id: a.draftId } }]);
          } else if (a.actionType === 'sanity.action.document.create' || a.actionType === 'sanity.action.document.version.create') mutate([{ createIfNotExists: { ...(a.attributes || a.document), _id: a.attributes?._id || a.document?._id } }]);
          else if (a.actionType === 'sanity.action.document.edit') {
            // as Sanity does: the first edit of a published document starts its draft from the published version
            const published = byId(a.publishedId);
            if (!byId(a.draftId) && published) mutate([{ createIfNotExists: { ...structuredClone(published), _id: a.draftId } }]);
            mutate([{ patch: { id: a.draftId, ...a.patch } }]);
          } else if (/discard|delete/.test(a.actionType)) mutate([{ delete: { id: a.draftId || a.versionId || a.publishedId } }]);
        }
        return send(req, 200, { transactionId: rev() });
      }
      if (/^\/data\/listen\//.test(p)) return listen(req, url);
      if (/^\/data\/history\/[^/]+\/transactions/.test(p)) return new Response('', { status: 200, headers: { 'content-type': 'application/x-ndjson', ...cors(req) } });
      if (/^\/data\/history\//.test(p)) return send(req, 200, { documents: [] });
      if (p === '/ping' || p === '/help') return send(req, 200, p === '/help' ? { result: [] } : {});
      if (p.startsWith('/schedules/')) return send(req, 200, { schedules: [] });
      if (/^\/(journey|intake|telemetry|comments|tasks|releases|agent|insights|presence)/.test(p) || /telemetry|intake/.test(p)) return send(req, 200, req.method === 'GET' ? [] : {});
      if (log) console.log('  ↳ 404');
      return send(req, 404, { error: 'Not found in the demo stand-in', path: p });
    } catch (e) {
      console.error(req.method, p, e.message);
      return send(req, 400, { error: e.message });
    }
  }

  /**
   * The Studio's live connection (presence, "connected" status): JSON-RPC over a WebSocket with a ♥ heartbeat.
   * Every call succeeds; subscriptions get an id and stay quiet (one editor, nobody else online).
   * Answers the reply to one incoming message, or null.
   */
  function socketReply(raw) {
    let msg;
    try {
      msg = JSON.parse(String(raw));
    } catch {
      return null;
    }
    if (msg?.id === undefined) return null;
    const result = /_subscribe$/.test(msg.method) ? rev() : /presence|rollCall/i.test(msg.method) ? [] : true;
    return JSON.stringify({ jsonrpc: '2.0', id: msg.id, result });
  }

  /** Ends every open stream and keeps no new ones open: the preview's service worker, when a newer one is ready. */
  function retire() {
    retired = true;
    for (const close of [...closers]) close();
  }

  return { handle, socketReply, retire, docs: () => docs };
}
