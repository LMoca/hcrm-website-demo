// The public CMS preview's service worker (/cms-preview/sw.js, built by scripts/build-cms-preview.mjs).
//
// The preview is the real Studio, built with a made-up API address (*.cms-preview.invalid, a name that can never
// exist on the internet). This worker answers every request to that address inside the visitor's browser, with the
// same stand-in as `npm run studio:demo` (scripts/lib/demo-api.mjs), seeded with the website's own content. So the
// preview never talks to Sanity, never touches the real CMS or the website, and needs no server.
// Edits are kept in this browser only (the Cache API), until "Reset the preview" or a new seed is deployed.
import { createDemoApi, DEMO_TOKEN } from '../lib/demo-api.mjs';

/* global __SEED__, __SEED_VERSION__ */
const SCOPE = new URL('./', self.location.href).pathname; // /cms-preview/
const CACHE = 'hcrm-cms-preview';
const STATE = `${SCOPE}__state?v=${__SEED_VERSION__}`;
const FAKE_HOST = /(^|\.)cms-preview\.invalid$/;
const ASSET = `${SCOPE}__asset/`;

let apiPromise = null;
function api() {
  apiPromise ??= (async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(STATE);
    const docs = saved ? await saved.json() : __SEED__;
    let timer;
    return createDemoApi({
      docs,
      projectName: 'HCRM Website (preview)',
      // no network here, so no connection limit: every live stream stays open, for 30 seconds at a time (then the
      // Studio reconnects), so this worker can stop when its pages close and a new deploy can take over
      liveStreams: Infinity,
      streamMs: 30000,
      loginUrl: (name) => `${self.location.origin}${SCOPE}__login/${name}`,
      saveUpload: async (bytes, name, type) => {
        await cache.put(ASSET + name, new Response(bytes, { headers: { 'content-type': type } }));
        return self.location.origin + ASSET + name;
      },
      onChange: (all) => {
        clearTimeout(timer);
        timer = setTimeout(() => cache.put(STATE, new Response(JSON.stringify(all), { headers: { 'content-type': 'application/json' } })), 250);
      },
    });
  })();
  return apiPromise;
}

async function asset(name) {
  if (!/^[0-9a-f]{40}\.(jpg|png|webp|gif|pdf)$/.test(name)) return new Response('Not found', { status: 404 });
  // uploaded in this browser, or one of the seed's own pictures (deployed beside the preview)
  const hit = await (await caches.open(CACHE)).match(ASSET + name);
  if (hit) return hit;
  const seeded = await fetch(`${SCOPE}__seed/${name}`);
  return seeded.ok ? seeded : new Response('Not found', { status: 404 });
}

async function reset() {
  const cache = await caches.open(CACHE);
  for (const req of await cache.keys()) await cache.delete(req);
  apiPromise = null;
  return new Response(JSON.stringify({ ok: true }), { headers: { 'content-type': 'application/json' } });
}

self.addEventListener('install', () => self.skipWaiting());
// A newer preview (a new deploy) has installed: it can only take over once this worker has no open responses, so end
// the live streams and open no more. It activates, and boot.js reloads the page onto it.
self.registration.addEventListener('updatefound', () => {
  const w = self.registration.installing;
  w?.addEventListener('statechange', () => w.state === 'installed' && apiPromise?.then((a) => a.retire()));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
// a page loaded with a hard reload isn't controlled until it asks (boot.js); a newly deployed preview replaces this
// one when boot.js unregisters it and reloads (edits are kept: they're in the Cache API)
self.addEventListener('message', (e) => e.data === 'claim' && e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  // pictures and PDFs, as Sanity's CDN would serve them (the Studio asks the made-up CDN, cdn.cms-preview.invalid,
  // or Sanity's own address)
  const cdn = (url.hostname === 'cdn.sanity.io' || FAKE_HOST.test(url.hostname)) && url.pathname.match(/^\/(?:images|files)\/demo\/production\/([0-9a-f]{40})(?:-\d+x\d+)?\.(\w+)$/);
  if (cdn) return e.respondWith(asset(`${cdn[1]}.${cdn[2]}`));
  // "Sanity": the made-up API address
  if (FAKE_HOST.test(url.hostname)) return e.respondWith(api().then((a) => a.handle(e.request)));
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith(ASSET)) return e.respondWith(asset(url.pathname.slice(ASSET.length)));
  // "sign in with …": straight back to the preview, signed in (only ever to this site's own preview)
  if (url.pathname.startsWith(`${SCOPE}__login/`)) {
    let back = new URL(SCOPE, self.location.origin);
    try {
      const o = new URL(url.searchParams.get('origin') || '', self.location.origin);
      if (o.origin === self.location.origin && o.pathname.startsWith(SCOPE)) back = o;
    } catch {}
    back.hash = `token=${DEMO_TOKEN}`;
    return e.respondWith(Response.redirect(back.toString(), 302));
  }
  if (url.pathname === `${SCOPE}__reset` && e.request.method === 'POST') return e.respondWith(reset());
  // boot.js asks before starting the Studio: is this worker in charge and answering?
  if (url.pathname === `${SCOPE}__ping`) return e.respondWith(api().then(() => new Response('ok', { headers: { 'x-cms-preview': __SEED_VERSION__ } })));
});
