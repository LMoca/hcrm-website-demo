/**
 * What editors paste into a link box, made into the link the website needs, so nobody has to know about https://.
 * Used by the link input (plugins/linkInput.tsx) when the editor leaves the box.
 *
 *   calendar.app.google/abc     → https://calendar.app.google/abc
 *   www.linkedin.com/company/x  → https://www.linkedin.com/company/x
 *   http://example.com          → https://example.com
 *   "https://x.com/a "  <https://x.com/a>   → https://x.com/a   (stray quotes, brackets, spaces)
 *   /contact/, #faq, mailto:…, tel:… and anything else unclear → left exactly as typed (validation explains)
 */
export function tidyLink(input: string): string {
  let v = (input ?? '').trim();
  const PAIRS: Record<string, string> = { '"': '"', "'": "'", '“': '”', '‘': '’', '<': '>', '(': ')' };
  while (v.length > 1 && PAIRS[v[0]] === v[v.length - 1]) v = v.slice(1, -1).trim();
  if (!v) return '';
  if (/^(\/|#|mailto:|tel:)/i.test(v)) return v;
  if (/^http:\/\//i.test(v)) v = 'https://' + v.slice(7);
  else if (/^https:\/\//i.test(v)) v = 'https://' + v.slice(8);
  else if (!/^[a-z][a-z0-9+.-]*:/i.test(v) && /^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}(?::\d+)?([/?#]\S*)?$/i.test(v)) v = 'https://' + v;
  return v;
}
