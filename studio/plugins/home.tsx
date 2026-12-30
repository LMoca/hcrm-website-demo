/**
 * The Studio's front door: the things editors do most, their recently edited posts (with each one's date and
 * status), a few numbers at a glance and shortcuts. The same layout as the BHCA and New Iron Studios' Home (their
 * plugins/home.tsx), with HCRM's own tasks, wording and colors. Also loads the site's fonts for the whole Studio.
 */
import { useEffect, useState, type ComponentType, type ReactNode } from 'react';
import { definePlugin, useClient, useCurrentUser, type LayoutProps } from 'sanity';
import { IntentLink, useRouter } from 'sanity/router';
import { HomeIcon } from '@sanity/icons/Home';
import { ComposeIcon } from '@sanity/icons/Compose';
import { EnvelopeIcon } from '@sanity/icons/Envelope';
import { InfoOutlineIcon } from '@sanity/icons/InfoOutline';
import { LaunchIcon } from '@sanity/icons/Launch';
import { ThListIcon } from '@sanity/icons/ThList';
import { TagIcon } from '@sanity/icons/Tag';
import { FONT_CSS, FONT_HEADING, FONT_MONO, FONT_TEXT, INK, NAVY, NAVY_DEEP, NAVY_NIGHT, CYAN, PAPER } from '../theme';
import { EDITOR_CSS } from '../editorLayout';
import { basePath } from '../basePath';

/** The website the Studio belongs to: the same address in production; SANITY_STUDIO_SITE_URL when run on its own. */
// the public preview (/cms-preview/, scripts/build-cms-preview.mjs): nothing real changes there
const PREVIEW = process.env.SANITY_STUDIO_PREVIEW === '1';
export const SITE = (process.env.SANITY_STUDIO_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : '')).replace(/\/$/, '');

const CSS = `
.bh{min-height:100%;background:${PAPER};color:${INK};font-family:${FONT_TEXT};padding:clamp(24px,4vw,48px) clamp(16px,4vw,48px) 80px}
.bh *{box-sizing:border-box}
.bh-in{max-width:1120px;margin:0 auto}
.bh-top{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px 32px;padding-bottom:28px;margin-bottom:28px;border-bottom:1px solid rgb(11 27 43/.1)}
.bh-logo{height:40px;width:auto;display:block;margin-bottom:26px}
.bh-kicker{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:${NAVY};font-weight:500;margin:0;font-family:${FONT_MONO}}
.bh h1{font-family:${FONT_HEADING};font-weight:400;font-size:clamp(32px,4.2vw,48px);line-height:1.05;margin:12px 0 10px;letter-spacing:-.02em}
.bh-lede{font-size:17px;color:#3a4a5c;margin:0;max-width:58ch;line-height:1.5}
.bh-site{display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border:1px solid rgb(11 74 139/.3);border-radius:999px;background:#fff;color:${NAVY};font-weight:600;font-size:14.5px;text-decoration:none;white-space:nowrap}
.bh-site:hover{border-color:${NAVY}}
.bh-site svg{font-size:18px}
.bh h2{display:flex;align-items:center;gap:14px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#6a7787;font-weight:500;font-family:${FONT_MONO};margin:0 0 14px}
.bh h2::after{content:'';flex:1;height:1px;background:rgb(11 27 43/.1)}
.bh-actions{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin-bottom:40px}
.bh-card{display:flex;flex-direction:column;gap:14px;padding:20px;background:#fff;border:1px solid rgb(11 27 43/.1);border-radius:14px;color:inherit;text-decoration:none;box-shadow:0 1px 2px rgb(11 27 43/.05);transition:border-color .2s,box-shadow .2s,transform .2s}
.bh-card:hover{border-color:${CYAN};box-shadow:0 22px 40px -26px rgb(11 27 43/.4);transform:translateY(-1px)}
.bh-card:focus-visible,.bh a:focus-visible{outline:2px solid ${CYAN};outline-offset:2px}
.bh-card.main{background:#06274a;color:#fff;border-color:#06274a}
.bh-card.main:hover{border-color:${CYAN}}
.bh-ico{width:42px;height:42px;border-radius:10px;display:grid;place-items:center;background:rgb(11 74 139/.08);color:${NAVY};font-size:25px}
.bh-ico svg{display:block}
.bh-card.main .bh-ico{background:rgb(255 255 255/.14);color:#fff}
.bh-card-h{font-family:${FONT_HEADING};font-weight:500;font-size:19px;line-height:1.25;margin:0;letter-spacing:-.01em}
.bh-card-d{font-size:14px;line-height:1.45;color:#6a7787;margin:2px 0 0}
.bh-card.main .bh-card-d{color:#b9c6d4}
.bh-cols{display:grid;gap:32px;grid-template-columns:minmax(0,1.65fr) minmax(0,1fr);align-items:start}
@media(max-width:900px){.bh-cols{grid-template-columns:1fr}}
.bh-panel{background:#fff;border:1px solid rgb(11 27 43/.1);border-radius:14px;box-shadow:0 1px 2px rgb(11 27 43/.05);overflow:hidden}
.bh-list{list-style:none;margin:0;padding:0}
.bh-list li+li{border-top:1px solid rgb(11 27 43/.08)}
.bh-list a{display:flex;gap:14px;align-items:center;padding:14px 18px;color:${INK};text-decoration:none}
.bh-list a:hover{background:#faf9f5}
.bh-list a:hover .bh-t{text-decoration:underline}
.bh-txt{flex:1;min-width:0}
.bh-t{display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bh-when{display:block;font-size:13px;color:#6a7787;margin-top:1px}
.bh-tag{flex:none;font-size:12px;font-weight:600;padding:3px 9px;border-radius:999px;white-space:nowrap}
.bh-tag.draft{background:#fbe6df;color:#9c3a1b}
.bh-tag.live{background:#e1f1ea;color:#1f6b51}
.bh-more{display:block;padding:12px 18px;border-top:1px solid rgb(11 27 43/.08);background:#faf9f5;color:${NAVY};font-weight:600;font-size:14px;text-decoration:none}
.bh-more:hover{text-decoration:underline}
.bh-empty{color:#6a7787;font-size:15px;padding:16px 18px;margin:0}
.bh-stats{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:28px}
.bh-stat{background:#fff;border:1px solid rgb(11 27 43/.1);border-radius:14px;padding:14px 14px 12px;box-shadow:0 1px 2px rgb(11 27 43/.05)}
.bh-stat b{display:block;font-family:${FONT_HEADING};font-size:30px;font-weight:400;line-height:1;color:${INK};font-variant-numeric:tabular-nums}
.bh-stat span{display:block;margin-top:6px;font-size:12.5px;line-height:1.3;color:#6a7787}
.bh-short{list-style:none;margin:0 0 28px;padding:0}
.bh-short li+li{border-top:1px solid rgb(11 27 43/.08)}
.bh-short a{display:flex;align-items:center;gap:12px;padding:12px 16px;color:${INK};text-decoration:none}
.bh-short a:hover{background:#faf9f5}
.bh-short .bh-ico{width:34px;height:34px;border-radius:8px;font-size:20px}
.bh-short b{display:block;font-size:14.5px;font-weight:600}
.bh-short small{display:block;font-size:12.5px;color:#6a7787}
.bh-short .bh-go{margin-left:auto;color:#8a939d;font-size:18px}
.bh-tip{padding:16px 18px;border-radius:14px;background:#06274a;color:#fff;font-size:14px;line-height:1.55}
.bh-tip b{display:block;font-family:${FONT_HEADING};font-weight:500;font-size:16px;margin-bottom:4px}
.bh-tip p{margin:0;color:#b9c6d4}
.bh-tip+.bh-tip{margin-top:10px}
`;

type Recent = { _id: string; title?: string; published?: string; _updatedAt: string; draft: boolean };
type Stats = { published: number; drafts: number; faqs: number; guidelines: number };

function greeting(name?: string) {
  const h = new Date().getHours();
  const part = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  return name ? `${part}, ${name.split(' ')[0]}.` : `${part}.`;
}
const shortDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

/** A task card: start something new (create) or open one of the site's own documents (edit). */
function Card({ type, id, title, hint, icon: Icon, main }: { type: string; id?: string; title: string; hint: string; icon: ComponentType; main?: boolean }) {
  return (
    <IntentLink intent={id ? 'edit' : 'create'} params={id ? { id, type } : { type }} className={`bh-card${main ? ' main' : ''}`}>
      <span className="bh-ico" aria-hidden="true">
        <Icon />
      </span>
      <span>
        <p className="bh-card-h">{title}</p>
        <p className="bh-card-d">{hint}</p>
      </span>
    </IntentLink>
  );
}

/** A link to another place in the CMS, opened without reloading the page. */
function Go({ to, className, children }: { to: string; className?: string; children: ReactNode }) {
  const router = useRouter();
  const path = `${basePath}/${to}`;
  return (
    <a
      href={path}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        router.navigateUrl({ path });
      }}
    >
      {children}
    </a>
  );
}

function Shortcut({ to, icon: Icon, title, hint }: { to: string; icon: ComponentType; title: string; hint: string }) {
  return (
    <li>
      <Go to={to}>
        <span className="bh-ico" aria-hidden="true">
          <Icon />
        </span>
        <span>
          <b>{title}</b>
          <small>{hint}</small>
        </span>
        <span className="bh-go" aria-hidden="true">
          →
        </span>
      </Go>
    </li>
  );
}

function Home() {
  const client = useClient({ apiVersion: '2024-06-01' });
  const user = useCurrentUser();
  const [recent, setRecent] = useState<Recent[] | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  useEffect(() => {
    client
      .fetch<{ recent: Recent[]; stats: Stats }>(
        `{
          "recent": *[_type == "post"] | order(_updatedAt desc)[0...14]{ _id, title, published, _updatedAt, "draft": _id in path("drafts.**") },
          "stats": {
            "published": count(*[_type == "post" && !(_id in path("drafts.**"))]),
            "drafts": count(*[_id in path("drafts.**")]),
            "faqs": count(*[_type == "faq" && !(_id in path("drafts.**"))]),
            "guidelines": count(*[_type == "guidelineGroup" && !(_id in path("drafts.**"))].rows[])
          }
        }`,
      )
      .then(({ recent: rows, stats: st }) => {
        // one row per post: a draft stands for its post when both exist
        const seen = new Set<string>();
        setRecent(rows.filter((r) => !seen.has(r._id.replace(/^drafts\./, '')) && seen.add(r._id.replace(/^drafts\./, ''))).slice(0, 6));
        setStats(st);
      })
      .catch(() => setRecent([]));
  }, [client]);
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="bh">
      <style>{CSS}</style>
      <div className="bh-in">
        <div className="bh-top">
          <div>
            <img className="bh-logo" src={`${basePath}/static/logo.png`} alt="HCRM, Health Cost & Risk Management" />
            <p className="bh-kicker">Website editor · {today}</p>
            <h1>{greeting(user?.name)}</h1>
            <p className="bh-lede">{PREVIEW ? 'This is a preview of HCRM’s CMS. Look around and try anything: changes save as drafts, Publish works, and everything stays in this browser. The real website never changes.' : 'What would you like to do? Changes save as drafts, and nothing goes live until you press Publish. The website updates about two minutes after.'}</p>
          </div>
          <a className="bh-site" href={SITE || '/'} target="_blank" rel="noopener noreferrer">
            <LaunchIcon aria-hidden="true" /> View the website
          </a>
        </div>

        <h2>Start something</h2>
        <div className="bh-actions">
          <Card main type="post" title="Write a blog post" hint="A case study, white paper or announcement for Resources." icon={ComposeIcon} />
          <Card type="faq" title="Add an FAQ" hint="Answers search engines and AI assistants quote." icon={InfoOutlineIcon} />
          <Card type="guidelineGroup" title="Add clinical guidelines" hint="A condition for the guidelines table." icon={ThListIcon} />
          <Card type="settings" id="settings" title="Update contact details" hint="Phone, email, LinkedIn." icon={EnvelopeIcon} />
        </div>

        <div className="bh-cols">
          <section aria-labelledby="bh-recent">
            <h2 id="bh-recent">Recently edited posts</h2>
            <div className="bh-panel">
              {recent === null ? (
                <p className="bh-empty">Loading…</p>
              ) : recent.length ? (
                <ul className="bh-list">
                  {recent.map((r) => (
                    <li key={r._id}>
                      <IntentLink intent="edit" params={{ id: r._id.replace(/^drafts\./, ''), type: 'post' }}>
                        <span className="bh-txt">
                          <span className="bh-t">{r.title || 'Untitled post'}</span>
                          <span className="bh-when">
                            {r.published ? `Published ${shortDate(r.published)}` : 'Not dated yet'} · edited {shortDate(r._updatedAt)}
                          </span>
                        </span>
                        <span className={`bh-tag ${r.draft ? 'draft' : 'live'}`}>{r.draft ? 'Draft' : 'Published'}</span>
                      </IntentLink>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="bh-empty">No posts yet. Write the first one above.</p>
              )}
              <Go to="structure/post" className="bh-more">
                All blog posts →
              </Go>
            </div>
          </section>

          <aside aria-label="At a glance">
            <h2>At a glance</h2>
            <div className="bh-stats">
              <div className="bh-stat">
                <b>{stats?.published ?? '–'}</b>
                <span>published posts</span>
              </div>
              <div className="bh-stat">
                <b>{stats?.drafts ?? '–'}</b>
                <span>drafts in progress</span>
              </div>
              <div className="bh-stat">
                <b>{stats?.faqs ?? '–'}</b>
                <span>FAQs on the website</span>
              </div>
              <div className="bh-stat">
                <b>{stats?.guidelines ?? '–'}</b>
                <span>clinical guidelines</span>
              </div>
            </div>
            <h2>Shortcuts</h2>
            <ul className="bh-short bh-panel">
              <Shortcut to="settings/settings" icon={HomeIcon} title="Website details" hint="Phone, email, LinkedIn, description" />
              <Shortcut to="structure/topic" icon={TagIcon} title="Blog topics" hint="Case study, white paper, announcement…" />
            </ul>
            <div className="bh-tip">
              <b>No member data, ever</b>
              <p>The website is public. Never put patient or member names, claims or any other protected health information in a post, FAQ or file.</p>
            </div>
            <div className="bh-tip">
              <b>Posts from hcrm.net keep their address</b>
              <p>The six original posts can be edited but not renamed or deleted, so every link to them keeps working.</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

/**
 * Sanity's own menus and links stay out of sight for HCRM's team, as in the BHCA and New Iron Studios: Help &
 * resources, who's online, the upgrade button, the Published/Drafts switcher, the workspace arrow, "Manage project"
 * and any link to sanity.io. Buttons are found by their icons (@sanity/icons marks each svg with data-sanity-icon).
 */
const NAV = '[data-testid="studio-navbar"]';
const CHROME_CSS = `
[data-testid="button-resources-menu"],
[data-testid="menu-button-resources"],
[data-testid="releases-tool-link"],
[data-ui="ReleasesNav"],
[data-testid="group-tab-all-fields"],
${NAV} button:has(svg[data-sanity-icon="help-circle"]),
${NAV} button:has(svg[data-sanity-icon="users"]),
button:has(svg[data-sanity-icon="bolt"]),
${NAV} button:has(svg[data-sanity-icon="chevron-down"]) svg[data-sanity-icon="chevron-down"],
[data-ui="MenuItem"][href*="sanity.io"],
[data-ui="MenuDivider"]:has(+ [data-ui="MenuItem"][href*="sanity.io"]),
[data-ui="MenuDivider"]:last-child{display:none !important}
${NAV} button:has(svg[data-sanity-icon="chevron-down"]){pointer-events:none}
/* HCRM's top bar: deep navy, a navy-to-cyan rule along its foot (the site's scroll bar), cyan on the open tool */
${NAV}{background:linear-gradient(90deg,${NAVY_NIGHT},${NAVY_DEEP} 55%,#0a3a6e) !important;position:relative}
${NAV}::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;background:linear-gradient(90deg,${NAVY},${CYAN});pointer-events:none}
${NAV} [data-ui="Button"]{background:transparent !important;color:#fff !important;box-shadow:none !important}
${NAV} [data-ui="Button"] [data-ui="Text"],${NAV} [data-ui="Button"] svg{color:inherit !important}
${NAV} [data-ui="Button"]:hover{background:rgb(255 255 255/.1) !important}
${NAV} [data-ui="Button"]:focus-visible{outline:2px solid ${CYAN};outline-offset:1px}
${NAV} [data-ui="Button"][data-selected]{background:rgb(0 164 228/.18) !important;box-shadow:inset 0 -2px 0 ${CYAN} !important}
${NAV} input{background:rgb(255 255 255/.08) !important;color:#fff !important}
${NAV} img[alt=""]{border-radius:6px;box-shadow:0 0 0 1px rgb(255 255 255/.25)}
`;

/** Loads the site's fonts and the editing area's layout (editorLayout.ts) once, around the whole Studio, and hides Sanity's developer menus. */
function Layout(props: LayoutProps): ReactNode {
  return (
    <>
      <style>{FONT_CSS + CHROME_CSS + EDITOR_CSS}</style>
      {props.renderDefault(props)}
    </>
  );
}

export const hcrmHome = definePlugin({
  name: 'hcrm-home',
  tools: [{ name: 'home', title: 'Home', icon: HomeIcon, component: Home }],
  studio: { components: { layout: Layout } },
});
