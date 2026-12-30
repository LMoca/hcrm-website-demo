import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { Block } from "@/data/resources";
import { guidelineGroups } from "@/data/guidelines";
import { Arrow } from "@/components/Icons";

// Renders an article's blocks (src/data/resources.ts). Text may carry footnote markers written {^n},
// which link to the article's notes block, and bare URLs, which become links. Posts written in the CMS
// add **bold**, *italic* and [text](link) (scripts/lib/cms-shape.mjs); a backslash keeps a character literal.

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Only a path on this site (never //…), an https:// address, mailto: or tel: becomes a link. */
const safeHref = (href: string) => /^\/(?!\/)\S*$/.test(href) || /^https:\/\/\S+$/.test(href) || /^(mailto|tel):\S+$/.test(href);

/** A link: site paths through the router, other sites in a new tab. */
function A({ href, children, className = "text-navy underline" }: { href: string; children: ReactNode; className?: string }) {
  if (href.startsWith("/")) return <Link to={href} className={className}>{children}</Link>;
  const ext = href.startsWith("https://");
  return (
    <a href={href} className={className} {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
    </a>
  );
}

const unescape = (t: string) => t.replace(/\\([\\*[\]])/g, "$1");

function Inline({ text }: { text: string }) {
  const out: ReactNode[] = [];
  const re = /\[((?:\\.|[^\]\\])+)\]\(([^)\s]+)\)|\*\*((?:\\.|[^*\\])+)\*\*|\*((?:\\.|[^*\\])+)\*|\{\^(\d+)\}|(https?:\/\/[^\s)]+[^\s).,;])/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) out.push(unescape(text.slice(last, m.index)));
    if (m[1] !== undefined) {
      out.push(
        safeHref(m[2]) ? (
          <A key={m.index} href={m[2]}>
            <Inline text={m[1]} />
          </A>
        ) : (
          <Inline key={m.index} text={m[1]} />
        ),
      );
    } else if (m[3] !== undefined) {
      out.push(
        <strong key={m.index} className="font-semibold text-ink">
          <Inline text={m[3]} />
        </strong>,
      );
    } else if (m[4] !== undefined) {
      out.push(
        <em key={m.index}>
          <Inline text={m[4]} />
        </em>,
      );
    } else if (m[5]) {
      const n = m[5];
      out.push(
        <sup key={m.index} id={`ref-${n}`}>
          <a href={`#note-${n}`} className="text-navy no-underline hover:underline" aria-label={`Note ${n}`}>
            {n}
          </a>
        </sup>,
      );
    } else {
      out.push(
        <a key={m.index} href={m[6]} target="_blank" rel="noopener noreferrer" className="break-all text-navy underline">
          {m[6]}
        </a>,
      );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(unescape(text.slice(last)));
  return <>{out}</>;
}

/** The clinical guidelines HRM checks each member against, grouped by condition. */
export function Guidelines() {
  const total = guidelineGroups.reduce((n, g) => n + g.rows.length, 0);
  return (
    <div className="not-prose my-10">
      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-dim">
        {total} guidelines · {guidelineGroups.length} conditions and categories
      </p>
      <nav aria-label="Guideline categories" className="mt-4 flex flex-wrap gap-2">
        {guidelineGroups.map((g) => (
          <a
            key={g.title}
            href={`#g-${slugify(g.title)}`}
            // Open the category as well as jumping to it (the link still works without JavaScript).
            onClick={() => {
              const d = document.getElementById(`g-${slugify(g.title)}`);
              if (d instanceof HTMLDetailsElement) d.open = true;
            }}
            className="chip hover:border-navy hover:text-navy"
          >
            {g.title} <span className="ml-1.5 text-dim">{g.rows.length}</span>
          </a>
        ))}
      </nav>
      <div className="mt-6 space-y-3">
        {guidelineGroups.map((g) => (
          <details key={g.title} id={`g-${slugify(g.title)}`} className="edge group scroll-mt-28 rounded-2xl bg-white">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 font-serif text-[1.2rem] text-ink marker:hidden">
              <span>
                {g.title} <span className="ml-2 font-mono text-[11px] uppercase tracking-[0.12em] text-dim">{g.rows.length}</span>
              </span>
              <span aria-hidden="true" className="text-navy transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <table className="w-full border-t border-rule text-left text-[14.5px]">
              <caption className="sr-only">{g.title} guidelines and clinical rationale</caption>
              <thead className="bg-paper">
                <tr>
                  <th scope="col" className="w-[32%] px-6 py-2.5 font-mono text-[10.5px] font-normal uppercase tracking-[0.12em] text-dim">
                    Guideline
                  </th>
                  <th scope="col" className="px-6 py-2.5 font-mono text-[10.5px] font-normal uppercase tracking-[0.12em] text-dim">
                    Clinical rationale
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {g.rows.map((r, i) => (
                  <tr key={i} className="align-top">
                    <th scope="row" className="px-6 py-3.5 font-semibold text-ink">
                      {r.name}
                    </th>
                    <td className="px-6 py-3.5 leading-relaxed text-ink2">{r.rationale}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        ))}
      </div>
    </div>
  );
}

export default function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.kind) {
          case "p":
            return (
              <p key={i}>
                <Inline text={b.text} />
              </p>
            );
          case "h2":
            return <h2 key={i}>{b.text}</h2>;
          case "ul":
            return (
              <ul key={i} className="mb-6 list-disc space-y-2 pl-6 text-ink2 marker:text-cyan-deep">
                {b.items.map((t) => (
                  <li key={t.slice(0, 40)}>
                    <Inline text={t} />
                  </li>
                ))}
              </ul>
            );
          case "table":
            return (
              <div key={i} className="my-8 overflow-x-auto rounded-2xl bg-white edge">
                <table className="w-full text-left text-[15px]">
                  <caption className="px-6 pt-5 text-left font-mono text-[11px] uppercase tracking-[0.12em] text-dim">{b.caption}</caption>
                  <thead>
                    <tr className="border-b border-rule">
                      {b.head.map((h, j) => (
                        <th key={h} scope="col" className={`px-6 py-3 font-semibold text-ink ${j ? "text-right" : ""}`}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule">
                    {b.rows.map(([k, v], j) => (
                      <tr key={k} className={j === 0 ? "bg-cyan/5" : ""}>
                        <th scope="row" className="px-6 py-3 font-normal text-ink2">
                          <Inline text={k} />
                        </th>
                        <td className="px-6 py-3 text-right font-mono text-ink">{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "figure":
            return (
              <aside key={i} className="my-8 rounded-2xl bg-paper2 px-6 py-5 text-[14.5px] text-ink2">
                <p className="!mb-1 font-semibold text-ink">{b.title}</p>
                <p className="!mb-0">{b.text}</p>
              </aside>
            );
          case "notes":
            return (
              <ol key={i} aria-label="Notes" className="mt-12 space-y-2 border-t border-rule pt-6 text-[13.5px] leading-relaxed text-dim">
                {b.items.map((t, j) => (
                  <li key={j} id={`note-${j + 1}`} className="flex gap-2 scroll-mt-28">
                    <a href={`#ref-${j + 1}`} className="shrink-0 font-mono text-navy" aria-label={`Back to reference ${j + 1}`}>
                      {j + 1}.
                    </a>
                    <span>
                      <Inline text={t} />
                    </span>
                  </li>
                ))}
              </ol>
            );
          case "contact":
            return (
              <div key={i} className="my-10 rounded-2xl bg-white p-6 edge">
                <p className="eyebrow">For more information, contact</p>
                <p className="mt-3 font-semibold text-ink">{b.name}</p>
                <p className="mt-1 text-[15px]">
                  <a href={`mailto:${b.email}`} className="text-navy hover:underline">
                    {b.email}
                  </a>
                  <span className="mx-2 text-dim">·</span>
                  <a href={`tel:+1${b.phone.replace(/\D/g, "")}`} className="text-navy hover:underline">
                    {b.phone}
                  </a>
                </p>
              </div>
            );
          case "guidelines":
            return <Guidelines key={i} />;
          case "h3":
            return <h3 key={i}>{b.text}</h3>;
          case "ol":
            return (
              <ol key={i} className="mb-6 list-decimal space-y-2 pl-6 text-ink2 marker:text-cyan-deep">
                {b.items.map((t, j) => (
                  <li key={j}>
                    <Inline text={t} />
                  </li>
                ))}
              </ol>
            );
          case "image":
            return (
              <figure key={i} className="my-10">
                <img
                  src={`${b.src}${b.src.includes("?") ? "&" : "?"}w=1600&auto=format&fit=max`}
                  alt={b.alt}
                  width={b.width}
                  height={b.height}
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-full rounded-2xl"
                />
                {b.caption && <figcaption className="mt-3 text-[13.5px] text-dim">{b.caption}</figcaption>}
              </figure>
            );
          case "quote":
            return (
              <figure key={i} className="my-10 border-l-2 border-cyan pl-6">
                <blockquote className="font-serif text-[1.5rem] leading-snug text-ink">“{b.text}”</blockquote>
                {b.by && <figcaption className="mt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-dim">{b.by}</figcaption>}
              </figure>
            );
          case "callout":
            return (
              <aside key={i} className="my-8 rounded-2xl bg-cyan-soft px-6 py-5">
                <p className="eyebrow !mb-2">{({ takeaway: "Key takeaway", tip: "Tip", note: "Note" } as Record<string, string>)[b.tone] ?? "Note"}</p>
                {b.title && <p className="!mb-1 font-semibold text-ink">{b.title}</p>}
                <p className="!mb-0 whitespace-pre-line text-ink2">{b.text}</p>
              </aside>
            );
          case "cta":
            return safeHref(b.href) ? (
              <p key={i} className="my-8">
                <A href={b.href} className="btn-primary">
                  {b.label} <Arrow className="h-4 w-4" />
                </A>
              </p>
            ) : null;
        }
      })}
    </>
  );
}
