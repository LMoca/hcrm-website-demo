// Builds the public CMS preview into dist/client/cms-preview/: the real Studio (HCRM's schema, menus, Home screen
// and colours), seeded with the website's own content, for anyone to look around in at /cms-preview/.
//
// It is not the CMS. It never talks to Sanity: the Studio is built against a made-up API address
// (api.cms-preview.invalid, which can't exist on the internet) and a service worker (scripts/cms-preview/sw.js)
// answers that address inside the visitor's browser with the same stand-in as `npm run studio:demo`. Sign-in is any
// button; edits stay in that browser and never reach the website. The real CMS stays at its secret /edit- address
// (scripts/build-studio.mjs, docs/CMS.md).
//
// Runs on every build (it needs no keys). Skip it with CMS_PREVIEW=off.
// vercel.json gives everything under /cms-preview/ noindex, no framing and its own SPA rewrite; robots.txt disallows it.
import { execSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import { build } from "esbuild";

if (process.env.CMS_PREVIEW === "off") {
  console.log("cms-preview: CMS_PREVIEW=off, skipping");
  process.exit(0);
}
const BASE = "/cms-preview";
const OUT = `dist/client${BASE}`;
if (!fs.existsSync("studio/node_modules")) execSync("npm ci --prefix studio --no-audit --no-fund", { stdio: "inherit" });
// loaded only now: it uses the Studio's packages, which the line above installs (a clean build, e.g. on Vercel, has none)
const { resolveSeedAssets } = await import("./lib/seed-assets.mjs");

// the seed: today's website content, in Sanity's shape (the same file `npm run studio:demo` starts from)
execSync("node scripts/sanity-ndjson.mjs", { stdio: "inherit" });
const ndjson = fs.readFileSync("content/sanity/import.ndjson", "utf8");
// its pictures are files beside the preview (__seed/<sha1>.jpg), fetched by the service worker when first shown
// (written after the Studio build, which empties the folder)
const seedFiles = new Map();
const seed = await resolveSeedAssets(ndjson.split("\n").filter(Boolean).map((l) => JSON.parse(l)), (bytes, name) => {
  seedFiles.set(name, bytes);
  return `/cms-preview/__asset/${name}`;
});
const version = crypto.createHash("sha1").update(ndjson).digest("hex").slice(0, 12);

// the Studio, pointed at the made-up address. Every SANITY_STUDIO_* value is set here, so nothing from the real
// CMS's settings (its project, its secret address, its allowed sign-ins) can end up in the public preview.
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("SANITY_")));
Object.assign(env, {
  SANITY_STUDIO_PROJECT_ID: "demo",
  SANITY_STUDIO_DATASET: "production",
  SANITY_STUDIO_API_HOST: "https://api.cms-preview.invalid",
  SANITY_STUDIO_BASE_PATH: BASE,
  SANITY_STUDIO_PREVIEW: "1",
  SANITY_STUDIO_ALLOWED_EMAILS: "editor@hcrm.net",
});
execSync(`npm --prefix studio run build -- ../${OUT}`, { stdio: "inherit", env });

// the page the preview steps out to while a new deploy takes over (scripts/cms-preview/update.js)
fs.mkdirSync("dist/client/cms-preview-update", { recursive: true });
for (const f of ["update.html", "update.js"]) fs.copyFileSync(`scripts/cms-preview/${f}`, `dist/client/cms-preview-update/${f === "update.html" ? "index.html" : f}`);
fs.mkdirSync(`${OUT}/__seed`, { recursive: true });
for (const [name, bytes] of seedFiles) fs.writeFileSync(`${OUT}/__seed/${name}`, bytes);

// the service worker (with the seed inside it) and the starter
await build({
  entryPoints: ["scripts/cms-preview/sw.js"],
  bundle: true,
  minify: true,
  format: "iife",
  platform: "browser",
  target: "es2020",
  outfile: `${OUT}/sw.js`,
  define: { __SEED__: JSON.stringify(seed), __SEED_VERSION__: JSON.stringify(version) },
  legalComments: "none",
  logLevel: "error",
});
await build({ entryPoints: ["scripts/cms-preview/boot.js"], minify: true, target: "es2017", outfile: `${OUT}/boot.js`, logLevel: "error" });

// index.html: noindex, icons under the preview's address, and the Studio's scripts started by boot.js (after the
// service worker is in charge), never directly
const ROBOTS = '<meta name="robots" content="noindex, nofollow, noarchive, nosnippet, noimageindex" />';
for (const f of fs.readdirSync(OUT).filter((n) => n.endsWith(".html"))) {
  const p = `${OUT}/${f}`;
  let html = fs.readFileSync(p, "utf8");
  html = /<meta[^>]*name="robots"[^>]*>/i.test(html) ? html.replace(/<meta[^>]*name="robots"[^>]*>/gi, ROBOTS) : html.replace(/<head([^>]*)>/i, `<head$1>${ROBOTS}`);
  html = html.replace(/<link[^>]*favicon\.svg[^>]*>/gi, "").replace(/(href|src)="\/static\//g, `$1="${BASE}/static/`);
  html = html.replace(/<title>[^<]*<\/title>/i, "<title>CMS preview · HCRM Website</title>");
  const studio = [];
  html = html.replace(/<script\b([^>]*)><\/script>/gi, (tag, attrs) => {
    const src = attrs.match(/\bsrc="([^"]+)"/)?.[1];
    if (!src || !/\btype="module"/.test(attrs)) return tag;
    // Sanity's dashboard bridge (core.sanity-cdn.com) is for studios inside sanity.io; the preview loads nothing
    // from outside this site
    if (!src.startsWith(`${BASE}/`)) return "";
    studio.push(src);
    return "";
  });
  if (!studio.length) throw new Error(`cms-preview: no Studio script found in ${p}`);
  const attr = JSON.stringify(studio).replace(/"/g, "&quot;");
  html = html.replace(/<\/body>/i, `<script src="${BASE}/boot.js" data-scope="${BASE}/" data-studio="${attr}"></script></body>`);
  fs.writeFileSync(p, html);
}
console.log(`cms-preview: built at ${BASE}/ (seed ${version}, ${seed.length} documents)`);
