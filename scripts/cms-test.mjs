// End-to-end CMS test, without a Sanity project, as on the New Iron and BHCA sites: start the local stand-in
// (scripts/studio-demo.mjs --api-only), check that today's content survives the trip into the CMS and back
// unchanged, publish changes the way the Studio does, build the site against it, and check the result as a visitor
// (and a search engine) sees it. Afterwards the normal build (no CMS) is put back in dist/, unless --keep.
//
//   npm run test:cms            (about two minutes: two builds)
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { QUERY, fromSanity } from "./lib/cms-shape.mjs";
import { loadBuiltIn } from "./lib/load-data.mjs";

const API = "http://localhost:3344";
const OUT = "dist/client";
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const query = async (q) => {
  const r = await fetch(`${API}/v2024-06-01/data/query/production?perspective=published`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ query: q }) });
  return (await r.json()).result;
};
const mutate = async (mutations) => {
  const r = await fetch(`${API}/v2024-06-01/data/mutate/production`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ mutations }) });
  assert.ok(r.ok, `mutate failed: ${r.status}`);
};
let k = 0;
const span = (text, marks = []) => ({ _type: "span", _key: `s${k++}`, text, marks });
const block = (children, style = "normal", extra = {}) => ({ _type: "block", _key: `b${k++}`, style, markDefs: [], children: typeof children === "string" ? [span(children)] : children, ...extra });
const read = (p) => fs.readFileSync(path.join(OUT, p), "utf8");
const build = (env) => spawnSync(npm, ["run", "build"], { stdio: "inherit", shell: process.platform === "win32", env: { ...process.env, ...env } });

// 1. the stand-in, seeded with today's content
const api = spawn(process.execPath, ["scripts/studio-demo.mjs", "--api-only"], { stdio: ["ignore", "pipe", "inherit"] });
await new Promise((ok, fail) => {
  const t = setTimeout(() => fail(new Error("stand-in did not start")), 60_000);
  api.stdout.on("data", (d) => /studio demo API/.test(String(d)) && (clearTimeout(t), ok()));
});
let failed = false;
try {
  // 2. the round trip: built-in → CMS → site gives back exactly the built-in content
  const builtIn = await loadBuiltIn();
  const back = fromSanity(await query(QUERY), builtIn.faqGroups.map((g) => g.title));
  for (const a of builtIn.articles) {
    const got = back.posts.find((p) => p.slug === a.slug);
    // a picture comes back at the CMS's own address: check it's the same file, then compare the rest
    for (const [i, b] of a.body.entries()) {
      if (b.kind !== "image" || got?.body[i]?.kind !== "image") continue;
      const served = Buffer.from(await (await fetch(got.body[i].src)).arrayBuffer());
      assert.ok(served.equals(fs.readFileSync(path.join("public", b.src))), `picture survives the CMS unchanged: ${b.src}`);
      got.body[i] = { ...got.body[i], src: b.src };
    }
    assert.deepEqual(got, a, `post survives the CMS unchanged: ${a.slug}`);
  }
  assert.equal(back.posts.length, builtIn.articles.length, "every post imported");
  assert.deepEqual(back.faqGroups, builtIn.faqGroups, "FAQs survive the CMS unchanged");
  assert.deepEqual(back.homeFaqs.map((f) => f.q), builtIn.homeQuestions, "home page FAQs keep their switch");
  assert.deepEqual(back.guidelineGroups, builtIn.guidelineGroups, "clinical guidelines survive the CMS unchanged");
  assert.equal(back.settings.email, builtIn.site.email, "website details imported");
  console.log("✓ round trip: 6 posts, FAQs, guidelines and details come back from the CMS unchanged");

  // 3. publish, as editors would
  const faqId = (await query(`*[_type == "faq" && question == "What is HCRM?"][0]._id`)) ?? assert.fail("seeded FAQ");
  await mutate([
    { patch: { id: "settings", set: { phoneDisplay: "(773) 555-0199", phone: "+1-773-555-0199" } } },
    { patch: { id: faqId, set: { answer: "CMS TEST ANSWER: HCRM is a Chicago healthcare analytics company." } } },
    { patch: { id: "post-hcrm-announcing-hcrms-soc-2-certification", set: { title: "CMS TEST: Announcing HCRM's SOC 2 Certification" } } },
    // a post from hcrm.net deleted behind the Studio's back still keeps its address (the built-in copy)
    { delete: { id: "post-hcrm-impact-of-predictive-analytics" } },
    { patch: { id: "guidelines-asthma", insert: { after: "rows[-1]", items: [{ _type: "guideline", _key: "cmstest", name: "CMS TEST GUIDELINE", rationale: "Added in the Studio." }] } } },
    {
      createOrReplace: {
        _id: "post-cms-test",
        _type: "post",
        title: "Forecasting Stop-Loss Exposure in 2027",
        summary: "How HCRM's Health Risk Monitor flags members likely to cross a stop-loss threshold next year.",
        slug: { _type: "slug", current: "forecasting-stop-loss-exposure-2027" },
        topic: { _type: "reference", _ref: "topic-research" },
        published: "2026-12-01T15:00:00Z",
        body: [
          block("Why it matters", "h2"),
          block([span("CMS TEST BODY: written in the Studio with "), span("bold", ["strong"]), span(" and "), span("a link", ["l1"]), span(". Literal *stars* stay.")], "normal"),
          block("First step", "normal", { listItem: "number", level: 1 }),
          block("Second step", "normal", { listItem: "number", level: 1 }),
          { _type: "callout", _key: "c1", kind: "takeaway", title: "In short", text: "Forecast before renewal." },
          { _type: "dataTable", _key: "t1", caption: "CMS TEST TABLE", col1: "Group", col2: "Members", rows: [{ _type: "row", _key: "r1", a: "Self-funded", b: "1,200" }] },
          { _type: "cta", _key: "b1", label: "Start a conversation", href: "/contact/" },
          { _type: "cta", _key: "b2", label: "Unsafe", href: "javascript:alert(1)" },
        ].map((b) => (b.children?.some((c) => c.marks.includes("l1")) ? { ...b, markDefs: [{ _type: "link", _key: "l1", href: "/resources/" }] } : b)),
      },
    },
    { createOrReplace: { _id: "drafts.post-draft-test", _type: "post", title: "DRAFT MUST NOT APPEAR", slug: { _type: "slug", current: "draft-must-not-appear" }, topic: { _type: "reference", _ref: "topic-research" }, published: "2026-12-02T00:00:00Z", body: [block("DRAFT BODY")] } },
  ]);

  // 4. build against it
  const b = build({ SANITY_PROJECT_ID: "demo", SANITY_DATASET: "production", SANITY_API_HOST: API });
  assert.equal(b.status, 0, "site build against the CMS");

  // 5. the site as visitors see it
  const post = read("forecasting-stop-loss-exposure-2027/index.html");
  assert.match(post, /CMS TEST BODY: written in the Studio with <strong[^>]*>bold<\/strong>/, "new post body with bold");
  assert.match(post, /<a [^>]*href="\/resources\/"[^>]*>a link<\/a>/, "link inside the text");
  assert.match(post, /Literal \*stars\* stay\./, "escaped characters stay literal");
  assert.match(post, /<ol[^>]*>[\s\S]*First step[\s\S]*Second step/, "numbered list");
  assert.match(post, /Key takeaway[\s\S]*Forecast before renewal\./, "highlighted box");
  assert.match(post, /CMS TEST TABLE/, "table block");
  assert.match(post, /href="\/contact\/"[^>]*>Start a conversation/, "safe button rendered");
  assert.doesNotMatch(post, /javascript:/, "unsafe button dropped");
  assert.match(post, /"datePublished":"2026-12-01T15:00:00\+00:00"/, "publish date in the structured data");
  assert.match(read("resources/index.html"), /Forecasting Stop-Loss Exposure in 2027/, "new post listed on Resources");
  assert.match(read("post-sitemap.xml"), /forecasting-stop-loss-exposure-2027/, "new post in the sitemap");
  assert.match(read("feed.xml"), /Forecasting Stop-Loss Exposure in 2027/, "new post in the RSS feed");
  assert.match(read("llms.txt"), /Forecasting Stop-Loss Exposure in 2027/, "new post in llms.txt");
  assert.match(read("announcing-hcrms-soc-2-certification/index.html"), /CMS TEST: Announcing HCRM(&#x27;|')s SOC 2 Certification/, "edited post from hcrm.net");
  assert.match(read("impact-of-predictive-analytics/index.html"), /Impact of Predictive Analytics/, "a deleted post from hcrm.net keeps its address");
  assert.match(read("identifying-members-needing-intervention-prior-to-projected-increase-in-cost/index.html"), /CMS TEST GUIDELINE/, "guideline added in the CMS");
  assert.match(read("index.html"), /CMS TEST ANSWER/, "home page FAQ from the CMS");
  assert.match(read("index.html"), /\(773\) 555-0199/, "phone number from Website details");
  const all = fs.readdirSync(OUT, { recursive: true }).filter((f) => String(f).endsWith(".html") || String(f).endsWith(".xml") || String(f).endsWith(".txt")).map((f) => read(String(f))).join("\n");
  assert.doesNotMatch(all, /DRAFT MUST NOT APPEAR|DRAFT BODY/, "drafts never reach the site");
  assert.match(read("robots.txt"), /Disallow: \/edit-/, "robots.txt blocks the CMS");
  console.log("\n✓ CMS end to end: publish → build → pages, Resources, sitemap, feed, llms.txt, FAQs, guidelines, details; drafts hidden; hcrm.net addresses kept");
} catch (e) {
  failed = true;
  console.error("\n✗", e.message);
} finally {
  api.kill();
  if (!process.argv.includes("--keep")) {
    console.log("\nPutting the normal build (no CMS) back in dist/ …");
    const env = { ...process.env };
    for (const v of ["SANITY_PROJECT_ID", "SANITY_API_HOST", "SANITY_STUDIO_PROJECT_ID"]) delete env[v];
    spawnSync(npm, ["run", "build"], { stdio: "inherit", shell: process.platform === "win32", env });
  }
}
process.exit(failed ? 1 : 0);
