/**
 * POST /api/contact: the contact form (/contact/) → an email to HCRM's team through Resend (resend.com).
 *
 * The browser half is src/lib/leads.ts. The same checks as the BHCA and New Iron forms:
 *  - same-site requests only (the Origin header must be this site);
 *  - JSON only, at most 16 KB;
 *  - a hidden "website" field that people never fill in (bots that fill it get a quiet "ok" and nothing is sent);
 *  - at most 5 submissions per visitor per 10 minutes (per warm instance);
 *  - every field trimmed, capped in length and stripped of control and invisible characters;
 *  - the PHI guard (src/lib/phi.ts) again, so a message carrying member identifiers is refused even if the
 *    browser check is skipped. The site, Resend and HCRM's inbox are not set up to hold PHI.
 * The email is plain text only (nothing a visitor types can become markup or a link), the subject is one line,
 * and Reply goes straight to the visitor.
 *
 * Env (Vercel → Settings → Environment Variables):
 *   RESEND_API_KEY   the Resend API key (sending access only). Without it the form runs as a dry run: it answers
 *                    { ok: true, dryRun: true } and logs only which fields were filled in, never their values.
 *   RESEND_FROM      optional; default "HCRM Website <website@hcrm.net>". The domain must be verified in
 *                    Resend → Domains (SPF and DKIM records on hcrm.net).
 *   CONTACT_TO       optional; who receives enquiries, comma-separated; default info@hcrm.net.
 * Setup: README.md → "Contact form (Resend)".
 */
import { findPhi } from "../src/lib/phi.js";

const env = (k: string): string | undefined => process.env[k] || undefined;

const MAX_BYTES = 16 * 1024;
const LIMITS = { firstname: 80, lastname: 80, email: 254, phone: 40, company: 160, org_type: 80, org_label: 120, topic: 40, message: 5000, page: 300 } as const;
type Field = keyof typeof LIMITS;
type Fields = Record<Field, string>;

const TOPICS: Record<string, string> = {
  conversation: "Start a conversation about HRM",
  walkthrough: "See a walkthrough on de-identified data",
  trial: "Free one-month trial on their own claims",
  partnership: "Partnership",
  general: "General question",
};

export const isEmail = (s: string) => s.length <= 254 && /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i.test(s);
export const isPhone = (s: string) => /^[+()\d\s.\-x/]{7,40}$/i.test(s) && (s.match(/\d/g) || []).length >= 7;

function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...headers } });
}

/** Normalised, single-spaced (except the message, which keeps its line breaks), no control or invisible characters. */
export function clean(v: unknown, max: number, multiline = false): string {
  if (typeof v !== "string") return "";
  let s = v.normalize("NFKC").replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g, "");
  s = multiline ? s.replace(/\r\n?/g, "\n").replace(/[^\S\n]+/g, " ").replace(/\n{3,}/g, "\n\n") : s.replace(/\s+/g, " ");
  // eslint-disable-next-line no-control-regex
  s = s.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "").trim();
  return s.slice(0, max);
}

/** Only requests from this site's own pages: the Origin must match the host the request came to (or SITE_URL). */
function sameSite(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    const o = new URL(origin).host;
    const allowed = new Set([new URL(req.url).host, req.headers.get("x-forwarded-host") ?? "", req.headers.get("host") ?? ""]);
    const site = env("SITE_URL");
    if (site) allowed.add(new URL(site).host);
    return allowed.has(o);
  } catch {
    return false;
  }
}

const hits = new Map<string, number[]>();
function rateLimited(req: Request, max = 5, windowMs = 10 * 60_000): boolean {
  const ip = (req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown").trim();
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // a warm instance never grows without bound
  return recent.length > max;
}

export function validate(f: Fields): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!f.firstname) errors.firstname = "Please add your first name.";
  if (!f.lastname) errors.lastname = "Please add your last name.";
  if (!isEmail(f.email)) errors.email = "Please add a valid email address.";
  if (f.phone && !isPhone(f.phone)) errors.phone = "Please check the phone number.";
  if (!f.company) errors.company = "Please add your organization.";
  if (!/^[a-z0-9-]{1,80}$/.test(f.org_type)) errors.org_type = "Please choose an organization type.";
  if (!TOPICS[f.topic]) errors.topic = "Please choose what you'd like to do.";
  const phi = findPhi([f.message, f.company].join(" "));
  if (phi.length) errors.message = `Your message looks like it includes ${phi.join(", ")}. Please remove it before sending.`;
  return errors;
}

/** The enquiry as a plain-text email. */
export function emailText(f: Fields): string {
  const lines = [
    `New enquiry from hcrm.net: ${TOPICS[f.topic]}`,
    "",
    `Name: ${f.firstname} ${f.lastname}`,
    `Email: ${f.email}`,
    f.phone ? `Phone: ${f.phone}` : "",
    `Organization: ${f.company}`,
    `Organization type: ${f.org_label || f.org_type}`,
    "",
    f.message ? "Message:" : "(No message)",
    f.message,
    "",
    "— Website enquiry —",
    f.page ? `Sent from: ${f.page}` : "",
    "Reply to this email to answer them directly.",
  ];
  return lines.filter((x, i, a) => x !== "" || (a[i - 1] !== "" && i > 0)).join("\n").trim();
}

export async function sendEmail(f: Fields): Promise<boolean> {
  const key = env("RESEND_API_KEY")!;
  const to = (env("CONTACT_TO") || "info@hcrm.net").split(",").map((a) => a.trim().toLowerCase()).filter(isEmail).slice(0, 10);
  if (!to.length) return false;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: env("RESEND_FROM") || "HCRM Website <website@hcrm.net>",
        to,
        // one line, so a visitor's text can't add headers
        subject: `Website enquiry: ${TOPICS[f.topic]} (${f.firstname} ${f.lastname}, ${f.company})`.replace(/[\r\n]+/g, " ").slice(0, 200),
        text: emailText(f),
        reply_to: f.email,
        tags: [{ name: "source", value: "contact_form" }, { name: "topic", value: f.topic }],
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) console.warn("[contact] Resend answered", r.status);
    return r.ok;
  } catch (e) {
    console.warn("[contact] not sent:", (e as Error).message);
    return false;
  }
}

export async function POST(req: Request): Promise<Response> {
  if (!sameSite(req)) return json({ ok: false, message: "Forbidden" }, 403);
  if (!(req.headers.get("content-type") || "").includes("application/json")) return json({ ok: false, message: "Send JSON." }, 415);
  if (rateLimited(req)) return json({ ok: false, message: "Too many submissions. Please wait a few minutes and try again." }, 429, { "retry-after": "600" });

  const raw = await req.text();
  if (new TextEncoder().encode(raw).length > MAX_BYTES) return json({ ok: false, message: "That message is too long." }, 413);
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
  } catch {
    return json({ ok: false, message: "Send JSON." }, 400);
  }

  // the honeypot: people never see this field, so only a bot fills it in. Pretend it worked, send nothing.
  if (typeof body.website === "string" && body.website.trim()) return json({ ok: true });

  const f = Object.fromEntries((Object.keys(LIMITS) as Field[]).map((k) => [k, clean(body[k], LIMITS[k], k === "message")])) as Fields;
  f.email = f.email.toLowerCase();
  if (f.page && !/^https:\/\/|^http:\/\/localhost[:/]/.test(f.page)) f.page = "";
  const errors = validate(f);
  if (Object.keys(errors).length) return json({ ok: false, message: "Please check the highlighted fields.", errors }, 400);

  if (!env("RESEND_API_KEY")) {
    console.log("[contact] dry run (RESEND_API_KEY not set); fields filled in:", (Object.keys(f) as Field[]).filter((k) => f[k]).join(", "));
    return json({ ok: true, dryRun: true });
  }
  if (!(await sendEmail(f))) return json({ ok: false, message: "We couldn't send that just now." }, 502);
  return json({ ok: true });
}

export function GET(): Response {
  return json({ ok: false, message: "Method not allowed" }, 405, { allow: "POST" });
}
