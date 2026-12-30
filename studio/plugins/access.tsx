/**
 * Only @hcrm.net accounts use this CMS (the same rule as the BHCA and New Iron sites', with HCRM's domain).
 * Sanity decides who is a member of the project (invite only @hcrm.net addresses in sanity.io/manage); this is the
 * second lock: anyone signed in with another address sees a "not for this account" screen instead of the Studio,
 * with a sign-out button. Others who need access (a developer, say) are listed in SANITY_STUDIO_ALLOWED_EMAILS:
 * comma-separated addresses, a Vercel build variable.
 */
import type { ReactNode } from 'react';
import { useCurrentUser, useWorkspace } from 'sanity';
import { basePath } from '../basePath';
import { FONT_TEXT, INK, NAVY, CYAN } from '../theme';

export const STAFF_DOMAIN = 'hcrm.net';
const extra = (process.env.SANITY_STUDIO_ALLOWED_EMAILS || '')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export const allowedEmail = (email?: string | null, also: string[] = extra) => {
  const e = (email || '').trim().toLowerCase();
  return (!!e && e.endsWith('@' + STAFF_DOMAIN)) || (!!e && also.includes(e));
};

const CSS = `
.na{min-height:100vh;display:grid;place-items:center;background:radial-gradient(ellipse at 80% 0%,#0b4a8b 0%,#06274a 45%,#041a33 100%);padding:24px 16px;font-family:${FONT_TEXT};color:${INK}}
.na-card{max-width:440px;background:#fff;border:1px solid rgb(11 27 43/.12);border-top:3px solid ${CYAN};border-radius:12px;padding:32px;box-shadow:0 24px 60px -20px rgb(0 0 0/.5)}
.na img{height:34px;width:auto;margin-bottom:20px}
.na h1{font-size:22px;letter-spacing:-.01em;margin:0 0 10px}
.na p{color:#3a4a5c;line-height:1.55;margin:0 0 14px}
.na button{font:inherit;font-weight:600;padding:11px 16px;border-radius:999px;border:1px solid ${NAVY};background:${NAVY};color:#fff;cursor:pointer}
.na button:focus-visible{outline:2px solid ${CYAN};outline-offset:2px}
`;

export function AccessGuard({ children }: { children: ReactNode }) {
  const user = useCurrentUser();
  const { auth } = useWorkspace();
  if (!user || allowedEmail(user.email)) return <>{children}</>;
  return (
    <div className="na">
      <style>{CSS}</style>
      <div className="na-card" role="alert">
        <img src={`${basePath}/static/logo.png`} alt="HCRM" />
        <h1>This account can’t use the HCRM CMS</h1>
        <p>
          You’re signed in as <strong>{user.email || user.name}</strong>. The CMS is for HCRM’s team, signing in with their @{STAFF_DOMAIN} email address.
        </p>
        <p>Sign out, then sign in with your @{STAFF_DOMAIN} address. No access yet? Ask an HCRM administrator to invite it.</p>
        <button type="button" onClick={() => auth.logout?.()}>
          Sign out
        </button>
      </div>
    </div>
  );
}
