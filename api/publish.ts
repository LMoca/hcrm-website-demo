/**
 * POST /api/publish: Sanity calls this whenever something is published or deleted in the CMS, and it starts a
 * rebuild of the website on Vercel, so what editors publish is live about one to two minutes later. The same
 * endpoint as the BHCA and New Iron sites' (their api/publish.ts and functions/api/publish.ts), for Vercel.
 *
 * The request must carry Sanity's signature for SANITY_WEBHOOK_SECRET, at most five minutes old. Drafts are
 * ignored. The deploy hook URL stays private here.
 * Env (Vercel → Settings → Environment Variables): SANITY_WEBHOOK_SECRET, VERCEL_DEPLOY_HOOK_URL. Setup: docs/CMS.md.
 */

const MAX_AGE_MS = 5 * 60_000;
const MAX_BODY = 256 * 1024;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store", "x-robots-tag": "noindex" } });

const b64url = (buf: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

/** Constant-time comparison of two strings. */
function same(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

/** Sanity signs `${t}.${body}` with HMAC-SHA256 and sends `sanity-webhook-signature: t=<ms>,v1=<base64url>`. */
export async function validSignature(header: string | null, body: string, secret: string, now = Date.now()): Promise<boolean> {
  const m = (header || "").match(/^t=(\d+),v1=([\w-]+)$/);
  if (!m) return false;
  const t = Number(m[1]);
  if (!Number.isFinite(t) || Math.abs(now - t) > MAX_AGE_MS) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const want = b64url(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${body}`)));
  return same(want, m[2]);
}

type Env = { SANITY_WEBHOOK_SECRET?: string; VERCEL_DEPLOY_HOOK_URL?: string };

export async function handlePublish(req: Request, env: Env, hookFetch: typeof fetch = fetch): Promise<Response> {
  if (req.method !== "POST") return new Response(null, { status: 405, headers: { allow: "POST" } });
  const secret = env.SANITY_WEBHOOK_SECRET;
  const hook = env.VERCEL_DEPLOY_HOOK_URL;
  if (!secret || !hook) return json({ ok: false, message: "Publishing to the website is not set up yet." }, 503);
  if (!/^https:\/\/api\.vercel\.com\//.test(hook)) return json({ ok: false, message: "VERCEL_DEPLOY_HOOK_URL must be a Vercel deploy hook." }, 503);
  if (Number(req.headers.get("content-length") || 0) > MAX_BODY) return json({ ok: false }, 413);
  const body = await req.text();
  if (body.length > MAX_BODY) return json({ ok: false }, 413);
  if (!(await validSignature(req.headers.get("sanity-webhook-signature"), body, secret))) return json({ ok: false }, 401);
  // the notification's payload: { _id, _type, op: delta::operation() }
  let event: { _id?: string } = {};
  try {
    event = JSON.parse(body) ?? {};
  } catch {
    /* not JSON: still a signed publish event */
  }
  // drafts never reach the site; the webhook's filter excludes them too, this is the backstop
  if (String(event._id || "").startsWith("drafts.")) return json({ ok: true, skipped: "draft" });
  const r = await hookFetch(hook, { method: "POST" });
  if (!r.ok) {
    console.error("[publish] deploy hook failed", r.status);
    return json({ ok: false }, 502);
  }
  return json({ ok: true, rebuilding: true }, 202);
}

export function POST(request: Request) {
  return handlePublish(request, process.env as Env);
}
