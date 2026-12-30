// Tests the contact form's server half (api/contact.ts) without sending anything: Resend's API is stubbed.
//   npm run test:contact
import { build } from "esbuild";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = mkdtempSync(path.join(tmpdir(), "hcrm-contact-"));
const out = path.join(dir, "contact.mjs");
await build({ entryPoints: [path.join(root, "api/contact.ts")], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
const { POST } = await import(pathToFileURL(out).href);

const sent = [];
const realFetch = globalThis.fetch;
let resendStatus = 200;
globalThis.fetch = async (url, init) => {
  if (String(url) !== "https://api.resend.com/emails") throw new Error(`unexpected fetch ${url}`);
  sent.push({ headers: init.headers, body: JSON.parse(init.body) });
  return new Response(JSON.stringify({ id: "test" }), { status: resendStatus });
};

const good = {
  firstname: "Jordan",
  lastname: "Lee",
  email: "Jordan.Lee@Example.org",
  phone: "(312) 555-0100",
  company: "Example Benefits Trust",
  org_type: "self-funded-employers-2",
  org_label: "Self-Funded Employers",
  topic: "walkthrough",
  message: "About 4,000 lives.\nRenewal in July.",
  website: "",
  page: "https://hcrm.net/contact/",
};
let ip = 0;
const call = (body, { origin = "https://hcrm.net", type = "application/json", raw } = {}) =>
  POST(
    new Request("https://hcrm.net/api/contact", {
      method: "POST",
      headers: { "content-type": type, ...(origin ? { origin } : {}), "x-real-ip": `10.0.0.${++ip}` },
      body: raw ?? JSON.stringify(body),
    }),
  );
const read = async (r) => ({ status: r.status, ...(await r.json()) });
let n = 0;
const ok = (msg) => { n++; console.log(`✓ ${msg}`); };

try {
  delete process.env.RESEND_API_KEY;
  let r = await read(await call(good));
  assert.deepEqual([r.status, r.ok, r.dryRun], [200, true, true]);
  assert.equal(sent.length, 0);
  ok("without RESEND_API_KEY: a dry run, nothing sent");

  process.env.RESEND_API_KEY = "re_test_key";
  process.env.CONTACT_TO = "sales@hcrm.net, ops@hcrm.net";
  r = await read(await call(good));
  assert.deepEqual([r.status, r.ok, r.dryRun], [200, true, undefined]);
  assert.equal(sent.length, 1);
  const m = sent[0].body;
  assert.equal(sent[0].headers.Authorization, "Bearer re_test_key");
  assert.deepEqual(m.to, ["sales@hcrm.net", "ops@hcrm.net"]);
  assert.equal(m.from, "HCRM Website <website@hcrm.net>");
  assert.equal(m.reply_to, "jordan.lee@example.org");
  assert.equal(m.subject, "Website enquiry: See a walkthrough on de-identified data (Jordan Lee, Example Benefits Trust)");
  assert.ok(m.text.includes("Organization type: Self-Funded Employers"));
  assert.ok(m.text.includes("About 4,000 lives.\nRenewal in July."));
  assert.ok(m.text.includes("Sent from: https://hcrm.net/contact/"));
  assert.equal(m.html, undefined);
  ok("with RESEND_API_KEY: one plain-text email to CONTACT_TO, Reply goes to the visitor");

  sent.length = 0;
  r = await read(await call({ ...good, website: "http://spam.example" }));
  assert.deepEqual([r.status, r.ok, sent.length], [200, true, 0]);
  ok("honeypot filled: a quiet ok, nothing sent");

  r = await read(await call(good, { origin: "https://evil.example" }));
  assert.equal(r.status, 403);
  r = await read(await call(good, { origin: null }));
  assert.equal(r.status, 403);
  ok("other sites (or no Origin): 403");

  r = await read(await call(null, { type: "application/x-www-form-urlencoded", raw: "a=b" }));
  assert.equal(r.status, 415);
  r = await read(await call(null, { raw: "{nope" }));
  assert.equal(r.status, 400);
  r = await read(await call(null, { raw: JSON.stringify({ ...good, message: "x".repeat(20000) }) }));
  assert.equal(r.status, 413);
  ok("not JSON, broken JSON, too large: refused");

  r = await read(await call({ ...good, email: "nope", firstname: "", org_type: "<b>", topic: "hack" }));
  assert.equal(r.status, 400);
  assert.deepEqual(Object.keys(r.errors).sort(), ["email", "firstname", "org_type", "topic"]);
  ok("missing or invalid fields: 400 with a message per field");

  r = await read(await call({ ...good, message: "Member ID 99812, DOB 4/2/61" }));
  assert.equal(r.status, 400);
  assert.match(r.errors.message, /member, patient, claim or record number/);
  assert.equal(sent.length, 0);
  ok("PHI in the message: refused on the server too");

  r = await read(await call({ ...good, firstname: "Jo\u0000rdan\u200B", lastname: "Lee\r\nBcc: x@y.z", page: "javascript:alert(1)" }));
  assert.equal(r.status, 200);
  const last = sent.at(-1).body;
  assert.ok(!/[\r\n]/.test(last.subject));
  assert.ok(last.text.includes("Name: Jordan Lee Bcc: x@y.z"));
  assert.ok(!last.text.includes("javascript:"));
  ok("control characters, header injection and unsafe page URLs are stripped");

  resendStatus = 500;
  r = await read(await call(good));
  assert.equal(r.status, 502);
  resendStatus = 200;
  ok("Resend down: 502, so the page shows the email and phone instead");

  const same = { ...good };
  const fixedIp = (body) =>
    POST(new Request("https://hcrm.net/api/contact", { method: "POST", headers: { "content-type": "application/json", origin: "https://hcrm.net", "x-real-ip": "10.9.9.9" }, body: JSON.stringify(body) }));
  const statuses = [];
  for (let i = 0; i < 6; i++) statuses.push((await fixedIp(same)).status);
  assert.deepEqual(statuses, [200, 200, 200, 200, 200, 429]);
  ok("more than 5 in 10 minutes from one visitor: 429");

  console.log(`\n✓ contact form: ${n} checks passed`);
} catch (e) {
  console.error("\n✗", e.message);
  process.exitCode = 1;
} finally {
  globalThis.fetch = realFetch;
  rmSync(dir, { recursive: true, force: true });
}
