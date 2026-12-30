import { useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Layout from "@/components/Layout";
import { PageHero } from "@/components/Blocks";
import Photo, { Tag } from "@/components/Photo";
import { Arrow, Check } from "@/components/Icons";
import { SITE } from "@/data/site";
import { audienceGroups, audiencesInGroup } from "@/data/audiences";
import { LeadError, submitLead } from "@/lib/leads";
import { findPhi } from "@/lib/phi";

const topics = [
  { v: "conversation", l: "Start a conversation about HRM" },
  { v: "walkthrough", l: "See a walkthrough on de-identified data" },
  { v: "trial", l: "Free one-month trial on our own claims" },
  { v: "partnership", l: "Partnership" },
  { v: "general", l: "General question" },
];

export default function Contact() {
  const [params] = useSearchParams();
  const [orgType, setOrgType] = useState("");
  const [topic, setTopic] = useState("conversation");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  // What the PHI guard found in the message, if anything; the form won't send until it's removed.
  const [phi, setPhi] = useState<string[]>([]);
  // The server's answer: field messages to show, a general message, and whether it ran as a dry run (no Resend key).
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errorText, setErrorText] = useState("");
  const [dryRun, setDryRun] = useState(false);

  // Prefill from CTA links (?type=health-plans-2, ?topic=partnership). Runs after hydration.
  useEffect(() => {
    const t = params.get("type");
    if (t) setOrgType(t);
    const tp = params.get("topic");
    if (tp && topics.some((x) => x.v === tp)) setTopic(tp);
  }, [params]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    // The site and its CRM aren't set up to hold PHI: stop messages that look like they carry it.
    const found = findPhi([get("message"), get("company")].join(" "));
    setPhi(found);
    if (found.length) {
      document.getElementById("message")?.focus();
      return;
    }
    setState("sending");
    setErrors({});
    setErrorText("");
    const typeSelect = e.currentTarget.elements.namedItem("org_type") as HTMLSelectElement | null;
    try {
      const out = await submitLead({
        firstname: get("firstname"),
        lastname: get("lastname"),
        email: get("email"),
        phone: get("phone"),
        company: get("company"),
        org_type: orgType,
        org_label: typeSelect?.selectedOptions[0]?.textContent ?? "",
        topic,
        message: get("message"),
        website: get("website"),
      });
      setDryRun(out.dryRun);
      setState("sent");
    } catch (err) {
      if (err instanceof LeadError && err.status >= 400 && err.status < 500) {
        setErrors(err.errors);
        setErrorText(err.message);
        const first = Object.keys(err.errors)[0];
        if (first) document.getElementById(first)?.focus();
      }
      setState("error");
    }
  }

  return (
    <Layout
      cta={{
        title: "Prefer to talk now?",
        body: `Call ${SITE.phoneDisplay} or email ${SITE.email}. We'll connect you with someone who knows your corner of the market.`,
        secondary: { label: "Read the FAQ", to: "/faq/" },
      }}
    >
      <PageHero
        photo="conversation"
        crumbs={[{ name: "Contact", path: "/contact/" }]}
        labelH1
        eyebrow="Contact"
        title={<>Tell us where you sit. <em className="text-navy">We'll show you what's ahead.</em></>}
        lede="We'll show you Health Risk Monitor running on 24 months of real, de-identified claims and eligibility data. After that you can try it free for one month: HCRM collects your medical and pharmacy claims and shows you your own forecast."
      />

      <section className="wrap grid gap-14 py-20 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {state === "sent" ? (
            <div className="card p-10" role="status">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sage-soft text-sage">
                <Check className="h-6 w-6" />
              </span>
              <h2 className="mt-6 font-serif text-[2rem]">Thank you. We'll be in touch shortly.</h2>
              <p className="mt-3 text-ink2">
                Someone from HCRM will reach out within one business day. In the meantime, you can email{" "}
                <a className="text-navy underline" href={`mailto:${SITE.email}`}>{SITE.email}</a>.
              </p>
              {dryRun && <p className="mt-4 text-[13px] text-dim">(Demo mode: email isn't set up on this server, so nothing was sent.)</p>}
            </div>
          ) : (
            <form onSubmit={onSubmit} className="card space-y-6 p-7 md:p-10" aria-describedby="form-note">
              {/* honeypot: hidden from people and screen readers; a bot that fills it in is quietly ignored */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label htmlFor="website">Leave this empty</label>
                <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
              </div>
              <fieldset>
                <legend className="label">What would you like to do?</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {topics.map((t) => (
                    <label key={t.v} className={`cursor-pointer rounded-full border px-4 py-2 text-[14px] transition-colors ${topic === t.v ? "border-navy bg-navy text-white" : "border-rule bg-white text-ink2 hover:border-ink/40"}`}>
                      <input type="radio" name="topic" value={t.v} checked={topic === t.v} onChange={() => setTopic(t.v)} className="sr-only" />
                      {t.l}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="firstname" className="label">First name</label>
                  <input id="firstname" name="firstname" required autoComplete="given-name" className="field" />
                </div>
                <div>
                  <label htmlFor="lastname" className="label">Last name</label>
                  <input id="lastname" name="lastname" required autoComplete="family-name" className="field" />
                </div>
                <div>
                  <label htmlFor="email" className="label">Work email</label>
                  <input id="email" name="email" type="email" required autoComplete="email" className="field" />
                </div>
                <div>
                  <label htmlFor="phone" className="label">Phone <span className="font-normal text-dim">(optional)</span></label>
                  <input id="phone" name="phone" type="tel" autoComplete="tel" className="field" />
                </div>
                <div>
                  <label htmlFor="company" className="label">Organization</label>
                  <input id="company" name="company" required autoComplete="organization" className="field" placeholder="Company or plan name" />
                </div>
                <div>
                  <label htmlFor="org_type" className="label">Organization type</label>
                  <select id="org_type" name="org_type" required value={orgType} onChange={(e) => setOrgType(e.target.value)} className="field">
                    <option value="" disabled>Choose one</option>
                    {audienceGroups.map((g) => (
                      <optgroup key={g.id} label={g.label}>
                        {audiencesInGroup(g.id).map((a) => (
                          <option key={a.slug} value={a.slug}>{a.name}</option>
                        ))}
                      </optgroup>
                    ))}
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="message" className="label">What's on your mind? <span className="font-normal text-dim">(optional)</span></label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  className="field"
                  placeholder="Population size, current vendors, renewal date, the problem you're trying to solve…"
                  aria-describedby="phi-note"
                  aria-invalid={phi.length > 0 || undefined}
                  onChange={(e) => phi.length && setPhi(findPhi(e.target.value))}
                />
                <p id="phi-note" className="mt-2 text-[13px] text-dim">
                  Please don't include patient or member health information (PHI), such as names with conditions, birth dates or member IDs. Plan-level details are fine.
                </p>
                {phi.length > 0 && (
                  <p role="alert" className="mt-2 rounded-xl bg-signal-soft px-4 py-3 text-[14px] text-signal">
                    Your message looks like it includes {phi.join(", ")}. Please remove it before sending. We'll collect member data only through a secure channel, under a business associate agreement (BAA).
                  </p>
                )}
              </div>
              <label className="flex items-start gap-3 text-[14px] text-ink2">
                <input type="checkbox" name="privacy_ack" required className="mt-1 h-4 w-4 shrink-0 accent-navy" />
                <span>
                  I've read the{" "}
                  <Link to="/privacy-policy/" className="font-semibold text-navy underline">
                    Privacy Policy
                  </Link>{" "}
                  and haven't included any patient or member health information.
                </span>
              </label>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p id="form-note" className="text-[13px] text-dim">
                  We'll only use this to respond to you.
                </p>
                <button type="submit" disabled={state === "sending"} className="btn-primary disabled:opacity-60">
                  {state === "sending" ? "Sending…" : "Start the conversation"} <Arrow />
                </button>
              </div>
              {state === "error" && (
                <div role="alert" className="rounded-xl bg-signal-soft px-4 py-3 text-[14px] text-signal">
                  {Object.keys(errors).length ? (
                    <>
                      <p>{errorText}</p>
                      <ul className="mt-1 list-disc pl-5">
                        {Object.entries(errors).map(([k, v]) => <li key={k}>{v}</li>)}
                      </ul>
                    </>
                  ) : (
                    <p>{errorText || "Something went wrong."} Please email {SITE.email} or call {SITE.phoneDisplay}.</p>
                  )}
                </div>
              )}
            </form>
          )}
        </div>

        <aside className="space-y-5 lg:col-span-5">
          <div data-reveal="clip">
            <Photo name="deskWork" ratio="16/10" sizes="(min-width: 1024px) 38vw, 100vw">
              <Tag label="A person, not a queue" value="Reply within one business day" tone="dark" className="float bottom-4 left-4" />
            </Photo>
          </div>
          <div className="card p-8">
            <p className="eyebrow">What happens next</p>
            <ol className="mt-5 space-y-5">
              {[
                ["A short call", "We learn your organization, population and goals."],
                ["A walkthrough", "Health Risk Monitor running on 24 months of real, de-identified claims."],
                ["A free month", "We sign a business associate agreement (BAA), then collect your claims securely and show your own 12-month forecast."],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy font-mono text-[13px] text-white">{i + 1}</span>
                  <span>
                    <span className="block font-semibold">{t}</span>
                    <span className="text-[15px] text-ink2">{d}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="card p-8">
            <p className="eyebrow">General questions</p>
            <ul className="mt-4 space-y-2 text-[15.5px]">
              <li><a href={`mailto:${SITE.email}`} className="font-semibold text-navy hover:underline">{SITE.email}</a></li>
              <li><a href={`tel:${SITE.phone}`} className="font-semibold text-navy hover:underline">{SITE.phoneDisplay}</a></li>
              <li className="text-ink2">{SITE.city}, Illinois</li>
              <li><a href={SITE.linkedin} target="_blank" rel="noopener noreferrer" className="text-ink2 hover:text-navy">Follow HCRM on LinkedIn</a></li>
            </ul>
          </div>
        </aside>
      </section>
    </Layout>
  );
}
