import { Link } from "react-router-dom";
import Layout from "@/components/Layout";
import { Answer, Checklist, FaqList, PageHero } from "@/components/Blocks";
import { Arrow } from "@/components/Icons";
import { solutionBySlug, solutions } from "@/data/solutions";
import { audienceBySlug } from "@/data/audiences";
import Photo, { Backdrop } from "@/components/Photo";
import { solutionPhoto } from "@/data/photos";
import { InfographicSection, ServiceInfographic } from "@/components/infographics/Panels";
import { RiskScene } from "@/components/home/Scenes";
import { PeopleBand, type BandChip } from "@/components/People";
import type { PhotoKey } from "@/data/photos";

// Who each solution is really for. Faces are illustrative; member numbers match the home-page story.
const human: Record<string, { photo: PhotoKey; eyebrow: string; title: string; body: string; chips: BandChip[]; align?: "right" }> = {
  "healthcare-predictive-analytics": {
    photo: "family",
    eyebrow: "Who the forecast is about",
    title: "Twelve months of warning, for the people who need it most.",
    body: "Every forecast is a member with a family, a job and a year ahead of them. Seeing it early gives everyone more options.",
    chips: [
      { face: "member0417", label: "Member 0417", value: "Forecast: $41,800 · ER risk", ring: "risk" },
      { face: "careManager", label: "Care team", value: "Reached in February", ring: "safe" },
      { face: "memberAmara", label: "Member 0093", value: "Asthma plan in place", ring: "safe", dark: true },
    ],
  },
  "data-normalization-and-validation": {
    photo: "deskWork",
    eyebrow: "Clean data, checked",
    title: "Behind 95%+ accuracy are people who check the codes.",
    body: "Statisticians, clinical analysts and claims specialists validate every feed, so each member's record is right before anyone acts on it.",
    align: "right",
    chips: [
      { face: "admin", label: "TPA feed", value: "Sent in their own layout", ring: "watch" },
      { face: "analyst", label: "Validation", value: "Invalid codes mapped", ring: "safe" },
      { face: "member0417", label: "Member 0417", value: "One clean record", ring: "safe", dark: true },
    ],
  },
  "clinical-reporting-and-outcome-assessment": {
    photo: "bedside",
    eyebrow: "What an outcome looks like",
    title: "Every outcome you report is a person who stayed well.",
    body: "Participants tracked against the cost HRM predicted for them, so the result is in dollars and in people.",
    chips: [
      { face: "memberGrey", label: "Participant", value: "No readmission in 12 months", ring: "safe" },
      { face: "physician", label: "Clinical lead", value: "Results vs. predicted baseline", ring: "safe", dark: true },
    ],
  },
  "healthcare-management": {
    photo: "holdingHands",
    eyebrow: "From a flag to a phone call",
    title: "From a flag, to a call, to a member doing better.",
    body: "HRM assigns each flagged member, tracks the outreach and the care plan, and measures the outcome against baseline.",
    chips: [
      { face: "memberAna", label: "Member · week 1", value: "Flagged: Rx refill gap", ring: "risk" },
      { face: "nurseBlue", label: "Nurse care manager", value: "Outreach completed", ring: "safe" },
      { face: "memberAna", label: "Member · week 6", value: "Refills back on track", ring: "safe", dark: true },
    ],
  },
  "stop-loss-reporting": {
    photo: "factory",
    eyebrow: "Behind a shock loss",
    title: "Every large claim is a person who needs care, not just a reserve.",
    body: "Seeing the claim early protects the plan, and it gives the care team time to find a better, lower-cost path for the member.",
    align: "right",
    chips: [
      { face: "memberRose", label: "Member 2290", value: "Specialty Rx · $186K projected", ring: "risk" },
      { face: "underwriter", label: "Stop-loss carrier", value: "Alerted before renewal", ring: "safe" },
      { face: "careManager", label: "Care manager", value: "Lower-cost site of care found", ring: "safe", dark: true },
    ],
  },
};

const visual: Record<string, { title: string; body: string }> = {
  "data-normalization-and-validation": {
    title: "From messy feeds to one clean dataset.",
    body: "Carrier, TPA, PBM, lab and EMR records arrive in different formats, some with invalid or home-grown codes. HRM validates and maps every one, so the forecast starts from the truth.",
  },
  "clinical-reporting-and-outcome-assessment": {
    title: "Proof, in dollars.",
    body: "Track program participants against the cost HRM predicted for them. The gap between the two lines is the outcome you report.",
  },
  "healthcare-management": {
    title: "From a flag to an outcome.",
    body: "Every flagged member moves through one workflow: assignment, outreach, care plan, and an outcome measured against baseline.",
  },
  "stop-loss-reporting": {
    title: "Shock losses, before renewal.",
    body: "HRM projects each member's next 12 months of claims against the specific deductible and alerts you daily to the members likely to exceed it.",
  },
};

// Faint photos behind the rows that would otherwise be blank (Backdrop): [sidebar, FAQ]. Always people at work in
// healthcare risk management, matched to the solution, and none repeats a photo already on that solution's page.
const backdrops: Record<string, [PhotoKey, PhotoKey]> = {
  "healthcare-predictive-analytics": ["laptop", "careTeam"],
  "data-normalization-and-validation": ["laptop", "review"],
  "clinical-reporting-and-outcome-assessment": ["consult", "clinicVisit"],
  "healthcare-management": ["nurse", "consult"],
  "stop-loss-reporting": ["boardroom", "laptop"],
};

export default function SolutionPage({ slug }: { slug: string }) {
  const s = solutionBySlug(slug);
  const others = solutions.filter((o) => o.slug !== slug);
  return (
    <Layout
      cta={{
        title: s.cta,
        query: `topic=${s.slug}`,
        secondary: { label: "Explore the platform", to: "/our-software/" },
        photo: "careVisit",
      }}
    >
      <PageHero
        crumbs={[{ name: "Services", path: "/services/" }, { name: s.name, path: `/${s.slug}/` }]}
        eyebrow={`Solution · ${s.kicker}`}
        title={s.name}
        lede={s.lede}
        aside={<Photo name={solutionPhoto[s.slug]} ratio="5/4" eager sizes="(min-width: 1024px) 40vw, 100vw" className="ken" />}
      />

      {/* Predictive analytics tells "who the money follows" with the full scroll scene that used to open the home page. */}
      {s.slug === "healthcare-predictive-analytics" ? (
        <RiskScene />
      ) : (
        <InfographicSection eyebrow="See it in Health Risk Monitor" title={visual[s.slug].title} body={visual[s.slug].body}>
          <ServiceInfographic slug={s.slug} />
        </InfographicSection>
      )}

      <section className="wrap grid gap-16 overflow-clip py-24 lg:grid-cols-12">
        <div className="max-w-4xl lg:col-span-12">
          <Answer>{s.answer}</Answer>
        </div>
        <article className="prose-hcrm lg:col-span-7">
          {s.sections.map((sec) => (
            <div key={sec.heading} data-reveal>
              <h2 className="first:mt-0">{sec.heading}</h2>
              {sec.body.map((p) => (
                <p key={p.slice(0, 32)}>{p}</p>
              ))}
            </div>
          ))}
        </article>
        <aside className="relative isolate lg:col-span-5">
          <Backdrop name={backdrops[s.slug]?.[0] ?? "analysts"} className="-right-10 left-0 top-[24rem] bottom-0" />
          <div className="card sticky top-28 p-8" data-reveal>
            <p className="eyebrow">Most used by</p>
            <ul className="mt-5 space-y-3">
              {s.forAudiences.map((a) => {
                const aud = audienceBySlug(a);
                return (
                  <li key={a}>
                    <Link to={`/${a}/`} className="group flex items-center justify-between gap-4 text-[15.5px] font-semibold text-ink hover:text-navy">
                      {aud.name}
                      <Arrow className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>
      </section>

      {human[s.slug] && <PeopleBand {...human[s.slug]} caption="Illustrative people" />}

      <section className="border-y border-rule bg-white">
        <div className="wrap py-24">
          <h2 className="h-section max-w-3xl" data-reveal>{s.listHeading}</h2>
          <div className="mt-12" data-reveal>
            <Checklist items={s.list} />
          </div>
        </div>
      </section>

      <FaqList faqs={s.faqs} photo={backdrops[s.slug]?.[1]} />

      <section className="border-t border-rule bg-paper2">
        <div className="wrap py-16">
          <p className="eyebrow">Other solutions</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((o) => (
              <Link key={o.slug} to={`/${o.slug}/`} className="card group p-6">
                <span className="font-mono text-[11px] uppercase tracking-eyebrow text-cyan-deep">{o.kicker}</span>
                <span className="mt-2 block font-serif text-[1.2rem] leading-snug group-hover:text-navy">{o.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
