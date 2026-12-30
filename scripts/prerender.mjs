// Renders every route to static HTML and writes the crawl files (sitemap_index + 4 sitemaps, robots, llms.txt).
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "dist/client");
const template = fs.readFileSync(path.join(out, "index.html"), "utf8");
const { render, routes, SITE, faqGroups, articles } = await import(
  pathToFileURL(path.join(root, "dist/server/entry-server.js")).href
);

const today = new Date().toISOString().slice(0, 10);
const abs = (p) => SITE.origin + (p === "/" ? "/" : p);

function write(rel, content) {
  const file = path.join(out, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

function page(url) {
  const { html, head } = render(url);
  return template.replace("<!--head-->", head).replace("<!--app-->", html);
}

for (const r of routes) {
  write(r.path === "/" ? "index.html" : `${r.path.slice(1)}/index.html`, page(r.path));
}
write("404.html", page("/404"));

// Sitemaps in the same layout Yoast SEO publishes on hcrm.net today: an index plus
// page, post, category and author sitemaps, so search engines see the same files at the same URLs.
const now = new Date().toISOString().replace(/\.\d+Z$/, "+00:00");
const groups = ["post", "page", "category", "author"];
for (const g of groups) {
  write(
    `${g}-sitemap.xml`,
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .filter((r) => r.sitemap === g)
  .map((r) => `\t<url>\n\t\t<loc>${abs(r.path)}</loc>\n\t\t<lastmod>${r.lastmod ?? now}</lastmod>\n\t</url>`)
  .join("\n")}
</urlset>
`,
  );
}
write(
  "sitemap_index.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${groups.map((g) => `\t<sitemap>\n\t\t<loc>${SITE.origin}/${g}-sitemap.xml</loc>\n\t\t<lastmod>${now}</lastmod>\n\t</sitemap>`).join("\n")}
</sitemapindex>
`,
);

// robots.txt: search engines and AI answer engines are explicitly welcome.
const aiBots = [
  "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "Claude-SearchBot",
  "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "Bingbot", "CCBot",
  "Amazonbot", "DuckAssistBot", "Meta-ExternalAgent", "MistralAI-User",
];
write(
  "robots.txt",
  `# HCRM welcomes search engines and AI assistants.
# The CMS (/edit-…), its public preview (/cms-preview/) and the site's endpoints (/api/) are never crawled; the
# secret part of the CMS address is never written here.
User-agent: *
Allow: /
Disallow: /edit-
Disallow: /cms-preview
Disallow: /api/

${aiBots.map((b) => `User-agent: ${b}\nAllow: /\nDisallow: /edit-\nDisallow: /cms-preview\nDisallow: /api/`).join("\n\n")}

Sitemap: ${SITE.origin}/sitemap_index.xml
`,
);

// llms.txt (https://llmstxt.org): a curated map for language models.
const section = (title, filter) =>
  `## ${title}\n\n${routes
    .filter(filter)
    .map((r) => `- [${r.head.title.replace(/ – HCRM$/, "")}](${abs(r.path)}): ${r.summary}`)
    .join("\n")}\n`;

write(
  "llms.txt",
  `# HCRM — Health Cost & Risk Management

> ${SITE.legalName} is a Chicago-based healthcare predictive analytics company (since ${SITE.foundingYear}). Its software, Health Risk Monitor (HRM), normalizes medical and pharmacy claims to over 95% accuracy and forecasts each member's medical cost, pharmacy cost, ER visits and inpatient days for the next 12 months, with compliance against 128 clinical standards of care. SOC 2 Type 2 certified; data stored in the U.S.

Key facts:
- Product: Health Risk Monitor (HRM), built on the MITCH predictive modeling engine
- Differentiator: connectivity. HRM connects claims payers, pharmacy benefit managers, clinical teams, wellness programs, stop-loss carriers and provider-network data into one source of truth for an employer's plan
- Inputs: 24 months of medical and pharmacy claims, eligibility, labs and EMR data; 250+ data sources supported
- Outputs: 12-month member and group cost forecasts, risk stratification, gaps in care, Daily Dashboard alerts, white-label reports
- Serves: self-funded employers, brokers and consultants, health plans, fully insured carriers, stop-loss carriers and captives, TPAs, clinics and providers, employer clinics, ACOs, population health teams, wellness vendors
- Contact: ${SITE.email}, ${SITE.phoneDisplay}, ${SITE.origin}/contact/
- Full text for LLMs: ${SITE.origin}/llms-full.txt

${section("Core pages", (r) => r.section === "core")}
${section("Services", (r) => r.section === "solution")}
${section("Who we serve", (r) => r.section === "audience" && r.head.path === r.path)}
${section("Company", (r) => r.section === "company")}
${section("Resources", (r) => r.section === "resource")}
## Optional

- [Privacy policy](${abs("/privacy-policy/")})
- [Terms of use](${abs("/terms-of-use/")})
`,
);

// llms-full.txt: every answer-first summary and FAQ in one file.
write(
  "llms-full.txt",
  `# HCRM — Health Cost & Risk Management: full reference

${routes
  .filter((r) => r.sitemap && r.section !== "other" && r.head.path === r.path)
  .map((r) => `## ${r.head.title}\nURL: ${abs(r.path)}\n\n${r.head.description}\n\n${r.summary}\n`)
  .join("\n")}
# Frequently asked questions

${faqGroups.map((g) => `## ${g.title}\n\n${g.items.map((f) => `### ${f.q}\n\n${f.a}\n`).join("\n")}`).join("\n")}`,
);

// RSS feed. WordPress serves it at /feed/ (plus category and author feeds); vercel.json rewrites
// those URLs to this file so existing feed subscribers keep working.
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const rfc822 = (d) => new Date(d).toUTCString();
const posts = [...articles].sort((a, b) => b.published.localeCompare(a.published));
const lastModified = posts.map((a) => a.modified).sort().at(-1);
write(
  "feed.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel>
\t<title>HCRM</title>
\t<atom:link href="${SITE.origin}/feed/" rel="self" type="application/rss+xml" />
\t<link>${SITE.origin}/</link>
\t<description>Enhance Your Health Plan with Predictive Analytics</description>
\t<lastBuildDate>${rfc822(lastModified)}</lastBuildDate>
\t<language>en-US</language>
${posts
  .map(
    (a) => `\t<item>
\t\t<title>${esc(a.title)}</title>
\t\t<link>${abs(`/${a.slug}/`)}</link>
\t\t<dc:creator>HCRM</dc:creator>
\t\t<pubDate>${rfc822(a.published)}</pubDate>
\t\t<category>Uncategorized</category>
\t\t<guid isPermaLink="true">${abs(`/${a.slug}/`)}</guid>
\t\t<description>${esc(a.summary)}</description>
\t</item>`,
  )
  .join("\n")}
</channel>
</rss>
`,
);

// Privacy guard: the Content-Security-Policy in vercel.json is what keeps trackers off the site.
// Fail the build if any page carries a script that policy would not allow (a third-party tag, or an
// inline script whose hash isn't listed), so nobody adds one by accident and ships a broken or leaky page.
{
  const vercel = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));
  const csp = vercel.headers.flatMap((h) => h.headers).find((h) => h.key === "Content-Security-Policy")?.value ?? "";
  const scriptSrc = csp.split(";").map((d) => d.trim()).find((d) => d.startsWith("script-src")) ?? "";
  if (!scriptSrc) throw new Error("vercel.json: Content-Security-Policy with script-src is missing");
  const problems = new Set();
  // the CMS (dist/client/edit-…, built afterwards by scripts/build-studio.mjs) has its own headers in vercel.json
  const htmlFiles = fs.readdirSync(out, { recursive: true }).filter((f) => String(f).endsWith(".html") && !String(f).startsWith("edit-"));
  for (const rel of htmlFiles) {
    const html = fs.readFileSync(path.join(out, String(rel)), "utf8");
    for (const [, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
      if (/type=["']application\/ld\+json["']/.test(attrs)) continue; // data, not code
      const src = attrs.match(/\bsrc=["']([^"']+)/)?.[1];
      if (src) {
        if (/^(https?:)?\/\//.test(src)) problems.add(`external script ${src} (${rel})`);
      } else if (body.trim()) {
        const hash = crypto.createHash("sha256").update(body).digest("base64");
        if (!scriptSrc.includes(`'sha256-${hash}'`)) problems.add(`inline script not in CSP, add 'sha256-${hash}' (${rel})`);
      }
    }
  }
  if (problems.size) throw new Error(`Privacy/CSP check failed:\n  ${[...problems].join("\n  ")}`);
}

// Addresses a new CMS post may not take (studio/reserved-paths.json, read by the Studio's "Web address" check): every
// page of the site and every redirect from hcrm.net. The posts' own addresses aren't listed: the Studio checks those
// against the other posts.
{
  const vercel = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));
  const postPaths = new Set(articles.map((a) => a.slug));
  const first = (p) => p.replace(/^\//, "").split(/[/{(?:]/)[0];
  const reserved = new Set(
    [...routes.map((r) => first(r.path)), ...vercel.redirects.map((r) => first(r.source)), ...(vercel.rewrites ?? []).map((r) => first(r.source)), "api", "studio", "admin", "wp-admin", "wp-login.php", "wp-json", "wp-content", "feed", "edit", "cms-preview", "cms-preview-update"]
      .filter((s) => s && !postPaths.has(s)),
  );
  fs.writeFileSync(path.join(root, "studio/reserved-paths.json"), JSON.stringify([...reserved].sort(), null, 1) + "\n");
}

// Trailing slashes, legacy WordPress URLs, the /sitemap.xml redirect and the 404 page are handled by vercel.json.
console.log(`Prerendered ${routes.length} routes + 404, sitemap_index + 4 sitemaps, robots, llms.txt, llms-full.txt, feed.xml; CSP check passed`);
