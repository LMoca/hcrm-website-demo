// The one place that knows both shapes of HCRM's content: the site's own (src/data/resources.ts, faqs.ts,
// guidelines.ts) and the CMS's (studio/schemaTypes/index.ts, Sanity's Portable Text for article bodies).
//
//   toSanity…   the site's built-in content → Sanity documents (scripts/sanity-ndjson.mjs: the one-time import, and
//               the seed of the local demo CMS)
//   fromSanity  what the CMS has published → the site's shapes (scripts/cms-pull.mjs, at build time)
//
// scripts/cms-test.mjs checks the round trip: built-in → CMS → site gives back exactly the built-in content.
//
// Inline text in the site's blocks is plain text with three small marks: **bold**, *italic* and [text](link), plus
// the footnote markers {^n} and bare https:// addresses that src/components/ArticleBody.tsx already renders.
// Characters that would be read as marks are escaped with a backslash.

import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const PUBLIC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../public");

const key = (...parts) => crypto.createHash("sha1").update(parts.join("|")).digest("hex").slice(0, 12);
export const postId = (slug) => `post-hcrm-${slug}`.slice(0, 120);
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Only a path on this site (never //…), an https:// address, mailto: or tel: becomes a link. */
export const safeHref = (href = "") => /^\/(?!\/)\S*$/.test(href) || /^https:\/\/\S+$/.test(href) || /^(mailto|tel):\S+$/.test(href);

/** ISO time in one spelling (2018-12-21T21:23:56+00:00), whatever the CMS stored. */
export const iso = (v) => {
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString().replace(/\.\d{3}Z$/, "+00:00");
};

/* ---------------- site → Sanity ---------------- */

const span = (text, k) => ({ _type: "span", _key: k, text, marks: [] });
const block = (style, text, k, list) => ({ _type: "block", _key: k, style, markDefs: [], children: [span(text, `${k}s`)], ...(list ? { listItem: list, level: 1 } : {}) });

/** The site's article blocks → Portable Text. The built-in text carries no marks, so each block is one span. */
export function blocksToPortable(blocks, slug) {
  const out = [];
  blocks.forEach((b, i) => {
    const k = key(slug, i);
    switch (b.kind) {
      case "p":
        return out.push(block("normal", b.text, k));
      case "h2":
      case "h3":
        return out.push(block(b.kind, b.text, k));
      case "ul":
      case "ol":
        return b.items.forEach((t, j) => out.push(block("normal", t, key(slug, i, j), b.kind === "ul" ? "bullet" : "number")));
      case "table":
        return out.push({ _type: "dataTable", _key: k, caption: b.caption, col1: b.head[0], col2: b.head[1], rows: b.rows.map(([a, v], j) => ({ _type: "row", _key: key(slug, i, j), a, b: v })) });
      case "figure":
        return out.push({ _type: "chartNote", _key: k, title: b.title, text: b.text });
      case "notes":
        return out.push({ _type: "footnotes", _key: k, items: b.items });
      case "contact":
        return out.push({ _type: "contactCard", _key: k, name: b.name, email: b.email, phone: b.phone });
      case "guidelines":
        return out.push({ _type: "guidelinesTable", _key: k, note: "guidelines" });
      case "image":
        // the picture is a file in public/ (at its hcrm.net path): Sanity's import uploads it (scripts/lib/seed-assets.mjs
        // does the same for the local stand-ins)
        return out.push({ _type: "image", _key: k, _sanityAsset: `image@${pathToFileURL(path.join(PUBLIC, b.src)).href}`, alt: b.alt, ...(b.caption ? { caption: b.caption } : {}) });
      default:
        throw new Error(`No CMS block for "${b.kind}" (scripts/lib/cms-shape.mjs)`);
    }
  });
  return out;
}

/** The built-in posts, FAQs, guidelines and details → Sanity documents (NDJSON rows). */
export function toSanityDocuments({ articles, faqGroups, guidelineGroups, site, homeQuestions }) {
  const topics = [...new Set(articles.map((a) => a.topic))];
  const topicId = (name) => `topic-${slugify(name)}`;
  return [
    {
      _id: "settings",
      _type: "settings",
      email: site.email,
      phoneDisplay: site.phoneDisplay,
      phone: site.phone,
      linkedin: site.linkedin,
      tagline: site.tagline,
      defaultDescription: site.defaultDescription,
    },
    ...topics.map((name, i) => ({ _id: topicId(name), _type: "topic", name, order: (i + 1) * 10 })),
    ...articles.map((a) => ({
      _id: postId(a.slug),
      _type: "post",
      legacy: true,
      title: a.title,
      summary: a.summary,
      slug: { _type: "slug", current: a.slug },
      topic: { _type: "reference", _ref: topicId(a.topic) },
      published: a.published,
      modified: a.modified,
      source: a.source,
      ...(a.pdf ? { pdfPath: a.pdf } : {}),
      ...(a.pdfLabel ? { pdfLabel: a.pdfLabel } : {}),
      ...(a.seoTitle ? { seoTitle: a.seoTitle } : {}),
      body: blocksToPortable(a.body, a.slug),
    })),
    ...faqGroups.flatMap((g) =>
      g.items.map((f, i) => ({ _id: `faq-${key(g.title, f.q)}`, _type: "faq", group: g.title, question: f.q, answer: f.a, order: (i + 1) * 10, onHome: homeQuestions.includes(f.q) })),
    ),
    ...guidelineGroups.map((g, i) => ({
      _id: `guidelines-${slugify(g.title)}`,
      _type: "guidelineGroup",
      title: g.title,
      order: (i + 1) * 10,
      rows: g.rows.map((r, j) => ({ _type: "guideline", _key: key(g.title, j), name: r.name, rationale: r.rationale })),
    })),
  ];
}

/* ---------------- Sanity → site ---------------- */

const escapeMarks = (t) => t.replace(/([\\*[\]])/g, "\\$1");

/** One Portable Text block's spans → the site's inline text (marks as **, *, [text](href)). */
function spansToText(b) {
  const defs = new Map((b.markDefs ?? []).map((d) => [d._key, d]));
  return (b.children ?? [])
    .map((c) => {
      let t = escapeMarks(c.text ?? "");
      if (!t) return "";
      const marks = c.marks ?? [];
      if (marks.includes("em")) t = `*${t}*`;
      if (marks.includes("strong")) t = `**${t}**`;
      const link = marks.map((m) => defs.get(m)).find((d) => d?._type === "link");
      if (link && safeHref(link.href)) t = `[${t}](${link.href})`;
      return t;
    })
    .join("");
}

/** Portable Text → the site's article blocks. Unknown or empty blocks are dropped, never shown raw. */
export function portableToBlocks(body = []) {
  const out = [];
  for (const b of body) {
    if (b._type === "block") {
      const text = spansToText(b);
      if (!text.trim()) continue;
      if (b.listItem) {
        const kind = b.listItem === "number" ? "ol" : "ul";
        const prev = out[out.length - 1];
        if (prev?.kind === kind) prev.items.push(text);
        else out.push({ kind, items: [text] });
      } else if (b.style === "h2" || b.style === "h3") out.push({ kind: b.style, text: (b.children ?? []).map((c) => c.text ?? "").join("") });
      else out.push({ kind: "p", text });
    } else if (b._type === "dataTable") out.push({ kind: "table", caption: b.caption ?? "", head: [b.col1 ?? "", b.col2 ?? ""], rows: (b.rows ?? []).map((r) => [r.a ?? "", r.b ?? ""]) });
    else if (b._type === "chartNote" && b.title) out.push({ kind: "figure", title: b.title, text: b.text ?? "" });
    else if (b._type === "footnotes" && b.items?.length) out.push({ kind: "notes", items: b.items });
    else if (b._type === "contactCard" && b.name) out.push({ kind: "contact", name: b.name, email: b.email ?? "", phone: b.phone ?? "" });
    else if (b._type === "guidelinesTable") out.push({ kind: "guidelines" });
    else if (b._type === "image" && b.url) out.push({ kind: "image", src: b.url, alt: b.alt ?? "", ...(b.caption ? { caption: b.caption } : {}), ...(b.w && b.h ? { width: b.w, height: b.h } : {}) });
    else if (b._type === "pullQuote" && b.quote) out.push({ kind: "quote", text: b.quote, ...(b.attribution ? { by: b.attribution } : {}) });
    else if (b._type === "callout" && b.text) out.push({ kind: "callout", tone: b.kind ?? "takeaway", ...(b.title ? { title: b.title } : {}), text: b.text });
    else if (b._type === "cta" && b.label && safeHref(b.href)) out.push({ kind: "cta", label: b.label, href: b.href });
  }
  return out;
}

/** The GROQ query for everything the site takes from the CMS (published documents only). */
export const QUERY = `{
  "settings": *[_id == "settings"][0]{ email, phoneDisplay, phone, linkedin, tagline, defaultDescription },
  "posts": *[_type == "post" && defined(slug.current) && defined(title) && defined(published)] | order(published desc){
    _id, title, summary, "slug": slug.current, "topic": topic->name, published, modified, source, pdfLabel, seoTitle,
    "pdf": coalesce(pdf.asset->url, pdfPath),
    "body": body[]{ ..., _type == "image" => { "url": asset->url, alt, caption, "w": asset->metadata.dimensions.width, "h": asset->metadata.dimensions.height } }
  },
  "faqs": *[_type == "faq" && defined(question) && defined(answer)] | order(order asc){ group, question, answer, onHome },
  "guidelines": *[_type == "guidelineGroup" && defined(title)] | order(order asc){ title, "rows": rows[defined(name)]{ name, "rationale": coalesce(rationale, "") } }
}`;

/** The query's result → the site's shapes (src/data/cms.ts reads this). Empty lists mean "keep the built-in content". */
export function fromSanity(data, faqOrder = []) {
  const settings = Object.fromEntries(Object.entries(data.settings ?? {}).filter(([, v]) => typeof v === "string" && v.trim()));
  const posts = (data.posts ?? []).map((p) => {
    const published = iso(p.published);
    const pdf = typeof p.pdf === "string" && (p.pdf.startsWith("/") || p.pdf.startsWith("https://")) ? p.pdf : undefined;
    return {
      slug: p.slug,
      title: p.title,
      published,
      modified: iso(p.modified) ?? published,
      topic: p.topic ?? "Article",
      summary: p.summary ?? "",
      source: pdf && p.source === "pdf" ? "pdf" : "post",
      ...(pdf ? { pdf, pdfLabel: p.pdfLabel || "PDF" } : {}),
      ...(p.seoTitle ? { seoTitle: p.seoTitle } : {}),
      body: portableToBlocks(p.body),
    };
  });
  const groups = [];
  for (const f of data.faqs ?? []) {
    const title = f.group || "More questions";
    let g = groups.find((x) => x.title === title);
    if (!g) groups.push((g = { title, items: [] }));
    g.items.push({ q: f.question, a: f.answer });
  }
  const rank = (t) => (faqOrder.includes(t) ? faqOrder.indexOf(t) : faqOrder.length);
  groups.sort((a, b) => rank(a.title) - rank(b.title));
  const homeFaqs = groups.flatMap((g) => g.items.filter((it) => (data.faqs ?? []).some((f) => f.onHome && f.question === it.q))).slice(0, 5);
  const guidelines = (data.guidelines ?? []).filter((g) => g.rows?.length);
  return { settings, posts, faqGroups: groups, homeFaqs, guidelineGroups: guidelines };
}
