// Today's content as Sanity documents, for the one-time import into HCRM's Sanity project and as the seed of the
// local demo CMS (scripts/studio-demo.mjs): the six posts from hcrm.net/resources/ (their addresses locked), the FAQs,
// the clinical guidelines, the blog topics and the website details.
//
//   npm run sanity:ndjson   → content/sanity/import.ndjson
//   then: cd studio && SANITY_STUDIO_PROJECT_ID=<id> npm run import   (docs/CMS.md → One-time setup)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadBuiltIn } from "./lib/load-data.mjs";
import { toSanityDocuments } from "./lib/cms-shape.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "content/sanity/import.ndjson");

const docs = toSanityDocuments(await loadBuiltIn());
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, docs.map((d) => JSON.stringify(d)).join("\n") + "\n");
const n = (t) => docs.filter((d) => d._type === t).length;
console.log(`sanity:ndjson: ${n("post")} posts, ${n("faq")} FAQs, ${n("guidelineGroup")} guideline groups, ${n("topic")} topics, website details → content/sanity/import.ndjson`);
