import { Link } from "react-router-dom";
import Layout from "@/components/Layout";
import { PageHero } from "@/components/Blocks";
import { audiences } from "@/data/audiences";
import { SITE } from "@/data/site";
import { terms } from "@/data/terms";
import { privacy, type PrivacyBlock } from "@/data/privacy";

// Groups consecutive list items so the policy renders as real lists.
function privacyNodes(blocks: PrivacyBlock[]) {
  const out: JSX.Element[] = [];
  for (let i = 0; i < blocks.length; ) {
    const [kind, text] = blocks[i];
    if (kind === "li") {
      const items: string[] = [];
      while (i < blocks.length && blocks[i][0] === "li") items.push(blocks[i++][1]);
      out.push(<ul key={i}>{items.map((t) => <li key={t.slice(0, 40)}>{t}</li>)}</ul>);
      continue;
    }
    out.push(kind === "h" ? <h2 key={i}>{text}</h2> : <p key={i}>{text}</p>);
    i++;
  }
  return out;
}

export function Legal({ kind }: { kind: "privacy" | "terms" }) {
  const isTerms = kind === "terms";
  const path = isTerms ? "/terms-of-use/" : "/privacy-policy/";
  const label = isTerms ? "Terms of use" : "Privacy policy";
  return (
    <Layout cta={{ title: "Questions about how we handle data?", body: `HCRM is SOC 2 Type 2 certified and stores all data in the U.S. Email ${SITE.email} and we'll walk you through our security practices.` }}>
      <PageHero photo="review" crumbs={[{ name: label, path }]} eyebrow="Legal" title={isTerms ? "HCRM Website Terms of Use (Agreement)" : "HCRM Online Privacy Policy"} />
      <section className="wrap py-16">
        {!isTerms && <SiteAtAGlance />}
        <div className="prose-hcrm max-w-prose">
          {isTerms ? (
            terms.map((t, i) => (i === 0 ? <p key={i}><strong>{t}</strong></p> : <p key={i}>{t}</p>))
          ) : (
            privacyNodes(privacy)
          )}
        </div>
      </section>
    </Layout>
  );
}

// Plain-language facts about this website, above the full policy. Keep in step with vercel.json's
// Content-Security-Policy, which is what actually stops trackers from loading.
const glance: [string, string][] = [
  ["No tracking", "This website runs no analytics, advertising pixels or tracking cookies, and its security settings block them from loading."],
  ["Contact form", "What you send goes to HCRM's team and is used only to reply to you. To send it, you confirm you've read this policy."],
  ["No PHI here", "The website isn't set up to receive protected health information (PHI). The contact form stops messages that look like they include member identifiers."],
  ["Plan data", "Claims and eligibility data reach HCRM only through secure channels, under a business associate agreement (BAA) signed before any PHI is shared."],
  ["Third parties", "Fonts load from Google Fonts and photos from Unsplash, so those services see your IP address when a page loads."],
];

function SiteAtAGlance() {
  return (
    <aside aria-labelledby="glance-title" className="card mb-12 max-w-4xl p-8">
      <h2 id="glance-title" className="eyebrow">
        This website at a glance
      </h2>
      <dl className="mt-5 grid gap-5 sm:grid-cols-2">
        {glance.map(([k, v]) => (
          <div key={k}>
            <dt className="font-semibold text-ink">{k}</dt>
            <dd className="mt-1 text-[14.5px] leading-relaxed text-ink2">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-[13px] text-dim">A summary only. The policy below is what governs.</p>
    </aside>
  );
}

export function NotFound() {
  return (
    <Layout>
      <PageHero
        photo="outdoors"
        crumbs={[{ name: "Not found", path: "/404" }]}
        eyebrow="404"
        title="This page wasn't in the forecast."
        lede="The page you're looking for has moved or doesn't exist. These are a good place to start:"
      >
        <ul className="mt-8 flex flex-wrap gap-3">
          <li><Link to="/" className="btn-primary">Home</Link></li>
          <li><Link to="/who-we-serve/" className="btn-ghost">Who we serve</Link></li>
          <li><Link to="/our-software/" className="btn-ghost">Platform</Link></li>
          <li><Link to="/faq/" className="btn-ghost">FAQ</Link></li>
        </ul>
        <p className="mt-10 text-[15px] text-ink2">
          Or jump to: {audiences.slice(0, 4).map((a, i) => (
            <span key={a.slug}>
              {i > 0 && " · "}
              <Link to={`/${a.slug}/`} className="text-navy underline">{a.name}</Link>
            </span>
          ))}
        </p>
      </PageHero>
    </Layout>
  );
}
