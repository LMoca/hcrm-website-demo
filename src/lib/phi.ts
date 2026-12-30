// A guardrail for free-text fields on the website. The site, and the email service its contact form sends through (Resend),
// are not set up to receive protected health information (PHI) under HIPAA, so messages that look like
// they carry member identifiers are stopped before they are sent.
//
// It catches the obvious identifiers only (SSNs, birth dates, member / claim / record numbers, ICD-10
// codes). It cannot recognize every kind of PHI, so the form also asks visitors not to include any.

const checks: { label: string; re: RegExp }[] = [
  { label: "a Social Security number", re: /\b\d{3}[- ]\d{2}[- ]\d{4}\b/ },
  { label: "a date of birth", re: /\b(dob|d\.o\.b\.?|date of birth|birth ?date|born on)\b/i },
  {
    label: "a member, patient, claim or record number",
    re: /\b(member|subscriber|patient|policy|claim|medical record|health plan|beneficiary)\s*(id|#|no\.?|number)\b|\bmrn\b/i,
  },
  { label: "a diagnosis code", re: /\b[A-TV-Z]\d{2}\.\d{1,4}\b/ },
];

/** Returns a description of each kind of identifier found in the text; empty when none. */
export function findPhi(text: string): string[] {
  return checks.filter((c) => c.re.test(text)).map((c) => c.label);
}
