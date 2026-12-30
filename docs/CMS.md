# The CMS: editing the HCRM website

hcrm.net runs its Resources posts on WordPress. The redesign replaces WordPress with **Sanity Studio**, the same CMS used for the BHCA and New Iron Solutions sites. HCRM's team signs in at a private address and edits content. When they press **Publish**, the website rebuilds itself in about 1 to 2 minutes. The site is still fully static HTML: Sanity is read only while building, never by visitors' browsers.

## Where content lives

| In the Studio | On the website |
|---|---|
| **Content → Write → Blog Posts** | `/resources/`, each post at its own address, the post sitemap, `feed.xml`, `llms.txt` |
| **Content → Around the site → FAQs** (by section) | `/faq/`, the FAQ rows on every page, the home page questions (the "Show on the home page" switch) |
| **Content → Around the site → Clinical Guidelines** | The guidelines table in the white paper post |
| **Content → Organize → Blog Topics** | The topic label on each post |
| **Settings → Website Details** | Email, phone, LinkedIn, tagline and default description, everywhere they appear |

Posts can be a written article, or a PDF with a short summary (**Source**: post or PDF). The body editor has headings, bold, italic, links, lists, pictures, pull quotes, highlighted boxes, buttons, data tables, chart notes, footnotes and contact cards. Each post also has an optional SEO title, a summary that is used as its description, and published and updated dates.

**The six posts brought over from hcrm.net keep their addresses.** Their address field is locked, and they can't be deleted or unpublished, so links from Google, LinkedIn and old emails keep working. If a post from hcrm.net is ever missing from the CMS, the site falls back to its built-in copy rather than showing a 404. A new post's address is checked against every page on the site, so a new post can't take over `/contact/` or another existing page.

**No member data, ever.** The CMS is for marketing content only. Never put PHI, member names or claims data in it. The Home screen says so too.

## Publishing

Edits save as drafts as you type, and drafts never appear on the site. **Publish** sends the change to Sanity. Sanity calls `/api/publish`, and that function starts a Vercel rebuild. The Studio shows "The website updates in about 1 to 2 minutes."

## The Studio's address, and keeping it out of search

- The Studio lives at `https://hcrm.net/edit-<secret>/`. `<secret>` is 24 or more random hex characters (`SANITY_STUDIO_BASE_PATH`). Bookmark it.
  - It is never linked from the site, and never appears in a sitemap or llms.txt.
  - `/wp-admin`, `/wp-login.php`, `/studio` and `/admin` just send people to the home page. Old WordPress bookmarks land somewhere sensible, and they don't reveal the Studio.
- **robots.txt** disallows `/edit-` and `/api/` for every crawler, including every named AI crawler. It does this without printing the secret part of the address.
- Every Studio response also carries these headers (`vercel.json`), and the Studio's HTML has the same robots meta tag:
  - `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noimageindex`
  - `Cache-Control: private, no-cache`
  - `frame-ancestors 'none'` and `X-Frame-Options: DENY`

  The site's own Content-Security-Policy applies to every other path.
- Sign-in uses Sanity accounts (Google, or email and password), with two-factor authentication if the account has it. Invite editors with the **Editor** role.
- Only **@hcrm.net** accounts get past sign-in (`studio/plugins/access.tsx`). Anyone else sees a "this account can't use the CMS" screen with a Sign out button. To let someone else in, such as an agency developer, add their sign-in address to `SANITY_STUDIO_ALLOWED_EMAILS` (comma-separated) and redeploy.

## The public preview: /cms-preview/

`https://hcrm.net/cms-preview/` (and `/cms-preview/` on every Vercel preview deployment) lets anyone see what the CMS looks like, at any time, with no account. It is the real Studio, with HCRM's menus, Home screen, colours and all of today's content. Any sign-in button works, and visitors can open, edit and publish anything.

**It is not the CMS.** It never talks to Sanity, the real CMS or the website:
- It is built against a made-up API address (`*.cms-preview.invalid`, which can't exist on the internet).
- A service worker in the visitor's browser (`scripts/cms-preview/sw.js`) answers that address with the same stand-in as `npm run studio:demo` (`scripts/lib/demo-api.mjs`).
- Changes are kept in that browser only. **Reset** in the corner note puts the content back.
- Each deploy refreshes the sample content. A browser that has the preview open steps out to `/cms-preview-update/` for a few seconds while the new version takes over, then comes back to the same screen, with its edits kept.
- Pictures in the content (the case study's two charts) are real images in the preview too. They're deployed beside it as `/cms-preview/__seed/<sha1>.jpg`.

How it's kept apart from the real CMS:
- It is built by `scripts/build-cms-preview.mjs` on every build; `CMS_PREVIEW=off` skips it. The build clears every `SANITY_*` setting first, so the real project, its secret address and its allowed sign-ins can never end up in it.
- robots.txt disallows `/cms-preview/` for every crawler, and its pages are sent with `noindex` and no framing (`vercel.json`). It's never linked from the site or listed in a sitemap.
- New posts can't take the address (`studio/reserved-paths.json`).

Locally: `npm run build && npm run preview`, then open `http://localhost:4173/cms-preview/`.

## Try it without a Sanity project

```bash
npm run studio:demo      # http://localhost:3343/studio/ (sign in with any button; nothing is saved to Sanity)
npm run test:cms         # end to end: publish in the stand-in → build → check pages, FAQs, sitemap, feed, llms.txt, drafts hidden
```

`scripts/studio-demo.mjs` is a local stand-in for Sanity's servers, adapted from the New Iron one. It is seeded with the site's real content (`npm run sanity:ndjson`). It supports editing, publishing, and photo and PDF uploads. Content lives in memory, and uploads go in `.studio-demo/`. Set `SANITY_STUDIO_SITE_URL=http://localhost:8081` so "View the website" opens `npm run dev`.

`npm run test:cms` runs the real build against the stand-in. It changes the phone number, a FAQ answer and a post title, deletes a post, adds a guideline and a new post (with an unsafe link that must not render), and leaves a draft. It then checks the built pages and puts the normal build back in `dist/`.

## One-time setup (developer)

1. **Sanity project.** Create one at sanity.io/manage (the free tier is enough), with dataset `production`.
   - Add these CORS origins, with credentials allowed: `https://hcrm.net`, the Vercel preview domain if you use it, and `http://localhost:3333`.
   - Invite HCRM's editors with the **Editor** role.
2. **Import today's content.** This brings in the 6 posts with their PDFs and dates, 15 FAQs, the 25 clinical guideline groups, the 6 topics and the website details:
   ```bash
   npm run sanity:ndjson
   cd studio && npm ci && SANITY_STUDIO_PROJECT_ID=<id> npm run import
   ```
3. **Vercel → the project → Settings → Environment Variables** (Production; add them to Preview too if previews should use the CMS):
   ```
   SANITY_PROJECT_ID=<id>               # the site reads content from Sanity at build time
   SANITY_DATASET=production
   SANITY_STUDIO_PROJECT_ID=<id>        # turns on building the Studio
   SANITY_STUDIO_DATASET=production
   SANITY_STUDIO_BASE_PATH=/edit-<openssl rand -hex 16>   # the secret address; never commit it
   SANITY_WEBHOOK_SECRET=<long random string>
   VERCEL_DEPLOY_HOOK_URL=<the deploy hook from step 4>
   # SANITY_STUDIO_ALLOWED_EMAILS=dev@agency.com   # extra non-@hcrm.net sign-ins
   # SANITY_API_TOKEN=…                 # only if the dataset is private
   ```
   The build command stays `npm run build`. It pulls the content (`scripts/cms-pull.mjs`), builds and prerenders the site, then builds the Studio into `dist/client/edit-<secret>/` (`scripts/build-studio.mjs`). If the CMS can't be reached, the build fails rather than publishing an empty site.
4. **Rebuild on publish.**
   - In Vercel, go to the project → Settings → Git → **Deploy Hooks**. Create "Sanity publish" for `main`, and put its URL in `VERCEL_DEPLOY_HOOK_URL`.
   - In sanity.io/manage, go to API → **Webhooks** and create one with these settings:
     - URL: `https://hcrm.net/api/publish`
     - Dataset: production
     - Trigger on: create, update and delete
     - Filter: `!(_id in path("drafts.**"))`
     - Projection: `{_id, _type, "op": delta::operation()}`
     - Method: POST
     - Secret: the value of `SANITY_WEBHOOK_SECRET`

   `api/publish.ts` checks the signature and that it is at most five minutes old, ignores drafts, and only then calls the hook.
5. **After the first deploy, check these:**
   - Open the Studio address and a deep link such as `/edit-<secret>/structure/post`. Then reload. Vercel's `trailingSlash` adds a slash to Studio screens; the Studio handles it, but confirm the reload lands on the same screen.
   - `curl -I` the Studio and check that it shows `X-Robots-Tag`.
   - Publish a small edit and watch a deploy start in Vercel.

Without `SANITY_PROJECT_ID`, the site builds from the built-in content in `src/data/`, exactly as it looks today.

## How it fits together

| File | Role |
|---|---|
| `scripts/cms-pull.mjs` | One GROQ query at build time, written to `src/data/cms-content.json` (git-ignored). Without a project, it removes that file. |
| `vite.config.ts`, `src/data/cms.ts` | Hand the pulled content to the app as `cms` (or `null`). |
| `src/data/resources.ts`, `faqs.ts`, `guidelines.ts`, `site.ts` | Lay the CMS over the built-in content. Posts merge with built-ins by address. FAQs and guidelines replace the built-ins when the CMS has any. Filled-in website details override the defaults. |
| `scripts/lib/cms-shape.mjs` | Converts between the site's blocks and Sanity's rich text, in both directions, plus the query and the import shape. |
| `src/components/ArticleBody.tsx` | Renders post bodies. Only `/…`, `https://`, `mailto:` and `tel:` links render. |
| `studio/` | The Studio. Its main parts are listed in the next table. |
| `api/publish.ts` | Signed webhook → Vercel deploy hook. |
| `scripts/build-studio.mjs` | Builds the Studio into the secret folder and adds the noindex meta tag. |
| `scripts/prerender.mjs` | Writes `studio/reserved-paths.json` (the addresses a new post can't take) and the robots rules. |
| `scripts/sanity-ndjson.mjs`, `scripts/studio-demo.mjs`, `scripts/cms-test.mjs` | Import file, local stand-in, end-to-end test. |
| `scripts/lib/demo-api.mjs` | The stand-in for Sanity's API, shared by `studio:demo`, `test:cms` and the public preview. |
| `scripts/build-cms-preview.mjs`, `scripts/cms-preview/` | The public preview at `/cms-preview/`: the Studio build, its service worker, starter and update page. |
| `scripts/lib/seed-assets.mjs` | Turns the seed's pictures into Sanity image assets for the local stand-ins (Sanity's own import uploads them itself). |

The parts of `studio/`:

| Part | File |
|---|---|
| Schema | `schemaTypes/index.ts` |
| Menus | `structure.ts` |
| Home screen | `plugins/home.tsx` |
| Access check | `plugins/access.tsx` |
| Theme | `theme.ts` |
| Two-column editing layout | `editorLayout.ts` |

The Studio uses HCRM's palette from `tailwind.config.ts`:
- A deep-navy top bar with a navy-to-cyan rule, like the site's footer and scroll bar.
- HCRM navy for Publish and other actions, and cyan for focus and the open tool.
- The site's sage green for "Published", and its signal orange for drafts and warnings. These are the same tones the site uses for falling and rising risk.
- Fraunces and Instrument Sans, the site's own fonts.

## Not brought over from the New Iron and BHCA Studios (yet)

These can be added later. Each one is self-contained in the New Iron repo.

- **History and backups:** a plain-words version history with restore, and the hourly backup branch.
- **Claude in the CMS:** the MCP connector that writes drafts.
- **Publish later:** scheduled publishing, and preview tabs.
- **Settings → Integrations / Team Access:** the status screens.
- **Pop-ups, editable main-page wording, and new pages from the CMS:** HCRM's pages stay in code for now, which keeps every hcrm.net address and title fixed. The CMS covers what WordPress covered (posts), plus the FAQs, the guidelines and the contact details.
