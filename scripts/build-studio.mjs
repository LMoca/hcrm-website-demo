// Builds the CMS (Sanity Studio) into dist/client/<secret address> when a Sanity project is configured
// (SANITY_STUDIO_PROJECT_ID). Without one (local work, demos, previews) this is a no-op, so the site builds from
// its built-in content alone. The same step as the BHCA and New Iron sites' scripts/build-studio.mjs, for Vercel.
//
// The address comes from SANITY_STUDIO_BASE_PATH and must be /edit- followed by 24+ hex characters, e.g.
// /edit-<openssl rand -hex 16>. It's never committed. vercel.json matches the /edit- prefix, never the secret:
//   - its pages load the Studio's index.html (the Studio is a single-page app)
//   - everything under it is sent with noindex, no caching and no framing, and without the site's own CSP (which
//     would block the Studio); robots.txt disallows /edit- for every crawler (scripts/prerender.mjs)
import { execSync } from "node:child_process";
import fs from "node:fs";

if (!process.env.SANITY_STUDIO_PROJECT_ID) {
  console.log("studio: SANITY_STUDIO_PROJECT_ID not set, skipping the CMS build");
  process.exit(0);
}
// the address is one path segment; keep only that (Git Bash on Windows turns /edit-… into C:/Program Files/Git/edit-…)
const base = "/" + ((process.env.SANITY_STUDIO_BASE_PATH || "").split(/[\\/]/).filter(Boolean).pop() || "");
if (!/^\/edit-[0-9a-f]{24,}$/.test(base)) {
  console.error("✗ studio: set SANITY_STUDIO_BASE_PATH to a secret address like /edit-<openssl rand -hex 16> (/edit- and 24+ hex characters)");
  process.exit(1);
}
if (!fs.existsSync("studio/node_modules")) execSync("npm ci --prefix studio --no-audit --no-fund", { stdio: "inherit" });
execSync(`npm --prefix studio run build -- ../dist/client${base}`, { stdio: "inherit", env: { ...process.env, SANITY_STUDIO_BASE_PATH: base } });

// Keep the Studio (and its sign-in screen) out of search engines and AI crawlers in its own HTML too, in case a
// copy is ever served without the X-Robots-Tag header.
const ROBOTS = '<meta name="robots" content="noindex, nofollow, noarchive, nosnippet, noimageindex" />';
for (const f of fs.readdirSync(`dist/client${base}`).filter((n) => n.endsWith(".html"))) {
  const p = `dist/client${base}/${f}`;
  const html = fs.readFileSync(p, "utf8");
  let out = /<meta[^>]*name="robots"[^>]*>/i.test(html) ? html.replace(/<meta[^>]*name="robots"[^>]*>/gi, ROBOTS) : html.replace(/<head([^>]*)>/i, `<head$1>${ROBOTS}`);
  // Sanity links its icons at /static/…; they live under the Studio's address. There is no SVG icon.
  out = out.replace(/<link[^>]*favicon\.svg[^>]*>/gi, "").replace(/(href|src)="\/static\//g, `$1="${base}/static/`);
  fs.writeFileSync(p, out);
}
console.log(`studio: built at ${base.slice(0, 6)}… with noindex`);
