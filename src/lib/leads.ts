// The contact form's submission: POST /api/contact (api/contact.ts), which emails HCRM's team through Resend.
// Nothing goes to a third party from the browser, so the CSP's connect-src stays 'self'.
// Without RESEND_API_KEY on the server the form still works as a dry run: the answer carries dryRun: true.

export type Lead = {
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
  company: string;
  org_type: string;
  org_label: string;
  topic: string;
  message: string;
  /** The hidden honeypot field; people leave it empty. */
  website: string;
};

export class LeadError extends Error {
  constructor(message: string, readonly errors: Record<string, string> = {}, readonly status = 0) {
    super(message);
  }
}

export async function submitLead(lead: Lead): Promise<{ dryRun: boolean }> {
  let res: Response;
  try {
    res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...lead, page: location.origin + location.pathname }),
    });
  } catch {
    throw new LeadError("network");
  }
  const out = (await res.json().catch(() => ({}))) as { ok?: boolean; dryRun?: boolean; message?: string; errors?: Record<string, string> };
  if (!res.ok || !out.ok) throw new LeadError(out.message || `HTTP ${res.status}`, out.errors ?? {}, res.status);
  return { dryRun: Boolean(out.dryRun) };
}
