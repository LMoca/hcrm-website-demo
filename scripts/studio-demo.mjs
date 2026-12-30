// A look-around copy of the CMS with no Sanity project: the real Studio (login screen, editor, the site's content)
// pointed at this local stand-in for Sanity's servers. Edits live in memory until the server stops; nothing is saved
// anywhere real. For looking at the CMS before HCRM's Sanity project exists, and for scripts/cms-test.mjs.
// The hosted version of the same thing is /cms-preview/ (scripts/build-cms-preview.mjs), which runs this stand-in
// in the visitor's browser instead; both use scripts/lib/demo-api.mjs.
//
//   npm run studio:demo   → http://localhost:3343/studio/  (sign in with any button; there is no password)
//   node scripts/studio-demo.mjs --api-only   → just the stand-in API on :3344 (for building the site against it)
//
// Seeded from content/sanity/import.ndjson (npm run sanity:ndjson).
// To build the website against it:  SANITY_PROJECT_ID=demo SANITY_API_HOST=http://localhost:3344 npm run build
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { spawn, execSync } from 'node:child_process';
import { WebSocketServer } from 'ws';
import { createDemoApi, DEMO_PROJECT, DEMO_TOKEN, DEMO_USER } from './lib/demo-api.mjs';
import { resolveSeedAssets } from './lib/seed-assets.mjs';

const PORT = 3344;
const SEED = 'content/sanity/import.ndjson';
const UPLOADS = path.resolve('.studio-demo/uploads');
const LOG = process.argv.includes('--log');
const TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', pdf: 'application/pdf' };

execSync('node scripts/sanity-ndjson.mjs', { stdio: 'inherit' });
// the seed's pictures (the case study's charts) go in the uploads folder, as if they'd been uploaded
const seed = await resolveSeedAssets(fs.readFileSync(SEED, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)), (bytes, name) => {
  fs.mkdirSync(UPLOADS, { recursive: true });
  fs.writeFileSync(path.join(UPLOADS, name), bytes);
  return `http://localhost:${PORT}/__asset/${name}`;
});

const api = createDemoApi({
  docs: seed,
  log: LOG,
  loginUrl: (name) => `http://${DEMO_PROJECT}.localhost:${PORT}/v1/auth/login/${name}`,
  saveUpload: async (bytes, name) => {
    fs.mkdirSync(UPLOADS, { recursive: true });
    fs.writeFileSync(path.join(UPLOADS, name), bytes);
    return `http://localhost:${PORT}/__asset/${name}`;
  },
});

const server = http
  .createServer(async (req, res) => {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    // uploaded images and PDFs: only files in the uploads folder, never anything else on disk
    if (url.pathname.startsWith('/__asset/')) {
      const name = decodeURIComponent(url.pathname.slice('/__asset/'.length));
      const f = path.resolve(UPLOADS, name);
      if (/^[0-9a-f]{40}\.(jpg|png|webp|gif|pdf)$/.test(name) && f.startsWith(UPLOADS + path.sep) && fs.existsSync(f)) {
        res.writeHead(200, { 'content-type': TYPES[name.split('.').pop()], 'access-control-allow-origin': '*' });
        return fs.createReadStream(f).pipe(res);
      }
      res.writeHead(404);
      return res.end();
    }
    // "sign in with …": straight back to the Studio, signed in
    if (/^\/v[\w.-]+\/auth\/login\//.test(url.pathname)) {
      const to = new URL(url.searchParams.get('origin') || 'http://localhost:3343/studio/');
      to.hash = `token=${DEMO_TOKEN}`;
      res.writeHead(302, { location: to.toString() });
      return res.end();
    }
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const request = new Request(url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) });
    const out = await api.handle(request);
    res.writeHead(out.status, Object.fromEntries(out.headers));
    if (!out.body) return res.end();
    const body = Readable.fromWeb(out.body);
    res.on('close', () => body.destroy());
    body.on('error', () => {});
    body.pipe(res);
  })
  .listen(PORT, () => console.log(`studio demo API: http://${DEMO_PROJECT}.localhost:${PORT}`));

const wss = new WebSocketServer({ noServer: true });
server.on('upgrade', (req, socket, head) => {
  if (!/\/socket\//.test(req.url)) return socket.destroy();
  wss.handleUpgrade(req, socket, head, (ws) => {
    const beat = setInterval(() => ws.readyState === 1 && ws.send('♥'), 10000);
    ws.send('♥');
    ws.on('message', (raw) => {
      const reply = api.socketReply(raw);
      if (reply) ws.send(reply);
    });
    ws.on('close', () => clearInterval(beat));
  });
});

// start the Studio against it, unless only the API was asked for
if (!process.argv.includes('--api-only')) {
  const studio = spawn(process.execPath, ['node_modules/sanity/bin/sanity', 'dev', '--port', '3343'], { cwd: 'studio', stdio: 'inherit', env: { ...process.env, SANITY_STUDIO_PROJECT_ID: DEMO_PROJECT, SANITY_STUDIO_DATASET: 'production', SANITY_STUDIO_API_HOST: `http://localhost:${PORT}`, SANITY_STUDIO_ALLOWED_EMAILS: DEMO_USER.email } });
  const stop = () => (studio.kill(), process.exit(0));
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
  console.log('Studio (demo): http://localhost:3343/studio/  · sign in with any button; nothing is saved');
}
