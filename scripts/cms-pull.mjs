// Runs before every build: fetches what HCRM's team has published in the CMS (Sanity) and writes it, already in the
// site's own shapes, to src/data/cms-content.json, which vite.config.ts hands to the site as __CMS__.
//
// Without SANITY_PROJECT_ID (local work, previews, any build before the Sanity project exists) it removes that file,
// and the site builds from its built-in content exactly as before. If the CMS is configured but can't be reached,
// the build fails rather than quietly publishing an old copy of the site.
//
// Env (Vercel → Settings → Environment Variables, and locally for testing):
//   SANITY_PROJECT_ID   the Sanity project
//   SANITY_DATASET      default "production"
//   SANITY_API_TOKEN    only if the dataset is private
//   SANITY_API_HOST     testing only: the local demo CMS (npm run studio:demo); ignored on Vercel
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { QUERY, fromSanity } from "./lib/cms-shape.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(root, "src/data/cms-content.json");
// the same order as FAQ_GROUPS in studio/schemaTypes/index.ts
const FAQ_ORDER = ["About HCRM", "Health Risk Monitor", "Data, security & implementation", "Healthcare predictive analytics, explained", "Stop-loss, renewals & program ROI", "Getting started"];

const projectId = process.env.SANITY_PROJECT_ID;
if (!projectId) {
  fs.rmSync(OUT, { force: true });
  console.log("cms: SANITY_PROJECT_ID not set, building from the built-in content");
  process.exit(0);
}
if (!/^[a-z0-9-]+$/.test(projectId)) {
  console.error("✗ cms: SANITY_PROJECT_ID should be the project's id (letters, digits and dashes)");
  process.exit(1);
}
const dataset = process.env.SANITY_DATASET || "production";
const token = process.env.SANITY_API_TOKEN;
const host = !process.env.VERCEL && process.env.SANITY_API_HOST;
const base = host || `https://${projectId}.${token ? "api.sanity.io" : "apicdn.sanity.io"}`;

const res = await fetch(`${base}/v2024-06-01/data/query/${dataset}?perspective=published`, {
  method: "POST",
  headers: { "content-type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  body: JSON.stringify({ query: QUERY }),
}).catch((e) => {
  console.error(`✗ cms: couldn't reach Sanity (${e.message})`);
  process.exit(1);
});
if (!res.ok) {
  console.error(`✗ cms: Sanity answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
  process.exit(1);
}
const { result } = await res.json();
const content = fromSanity(result ?? {}, FAQ_ORDER);
fs.writeFileSync(OUT, JSON.stringify(content, null, 1) + "\n");
console.log(
  `cms: ${content.posts.length} posts, ${content.faqGroups.reduce((n, g) => n + g.items.length, 0)} FAQs, ` +
    `${content.guidelineGroups.reduce((n, g) => n + g.rows.length, 0)} guidelines from ${host ? "the local demo CMS" : `Sanity (${dataset})`}`,
);
