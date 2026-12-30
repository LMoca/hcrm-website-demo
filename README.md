# HCRM website

A redesign of hcrm.net. React + Vite + Tailwind, **statically prerendered**: every route ships as real HTML with its own title, description, canonical, Open Graph tags and JSON-LD, so search engines and AI crawlers (GPTBot, ClaudeBot, PerplexityBot — which don't run JavaScript) see the full content.

```sh
npm install
npm run dev      # http://localhost:8081
npm run build    # dist/client is the deployable static site
npm run preview  # every URL ends in a slash, as on hcrm.net (/contact/)
npm run studio:demo   # the CMS, locally, with no Sanity account (docs/CMS.md)
                      # (also built into the site at /cms-preview/ for anyone to look around in)
npm run test:cms      # CMS end to end: publish → build → pages
npm run test:contact  # the contact form's server checks, with Resend stubbed
```

Two platforms, one job each: **Sanity** holds the content HCRM's team edits (posts, FAQs, guidelines, contact details), and **Resend** delivers contact-form enquiries by email. Both are optional at build time: without their keys the site builds from its built-in content and the form runs as a dry run.

## Where things live

| What | File |
| --- | --- |
| All copy (ported from hcrm.net) | `src/data/*.ts` |
| Audience pages, 18-month timelines | `src/data/audiences.ts` |
| Routes, live titles, sitemap groups, schema | `src/routes.tsx` |
| Connectivity section and diagram | `src/components/Connectivity.tsx` |
| Head tags / JSON-LD builders | `src/lib/seo.ts` |
| Closing CTA on every page | `src/components/CtaBand.tsx` (rendered by `Layout`) |
| Contact form → email (Resend) | `api/contact.ts` (server), `src/lib/leads.ts` (browser) |
| CMS (Sanity Studio) | `studio/`, `scripts/cms-pull.mjs`, `api/publish.ts`: see `docs/CMS.md` |
| Public CMS preview (`/cms-preview/`) | `scripts/build-cms-preview.mjs`, `scripts/cms-preview/`: see `docs/CMS.md` |
| What Vercel uploads | `.vercelignore` keeps notes, docs and local-only scripts out of the build upload |
| Static HTML, sitemap, robots, llms.txt | `scripts/prerender.mjs` |
| Vercel hosting: build output, trailing slashes, redirects, 404 | `vercel.json` |
| Copy notes from the original site | `docs/content/` |

## SEO parity with hcrm.net

The site keeps hcrm.net's indexed structure so search engines see a redesign, not a new site:

- **URLs**: every live URL is kept exactly, including trailing slashes and WordPress slugs like `/health-plans-2/` and `/health-management-mendors/`.
- **Titles**: every title uses the live "Page Name – HCRM" format. Where a live page has a meta description, it is reused word for word; pages without one get a new description.
- **H1s**: these match the live page names.
- **Sitemaps**: the build writes the same Yoast layout: `sitemap_index.xml` plus `page-`, `post-`, `category-` and `author-sitemap.xml`. `/sitemap.xml` 301s to the index, as Yoast does. `robots.txt` points to the index.
- **Additions**: the only URL not on the live site is `/faq/`, an answer-engine FAQ hub. `/privacy/` is a noindex placeholder and is left out of the sitemaps.
- **Archives**: `/category/uncategorized/` and `/author/teagen/` are kept as article archives.
- **Duplicate vendors page**: `/health-management-vendors/` (live title "Health Management Vendors-1") duplicates the vendors page. It still resolves and stays in the sitemap, but its canonical points to `/health-management-mendors/`. Recommend a 301 later.
- **`/services/`**: on hcrm.net this page holds leftover template content about an unrelated company (BluNiche). The URL is kept, with HCRM's actual services.
- **Uploads**: the PDFs and the share image live under `/wp-content/uploads/` on hcrm.net. Copy that folder across at launch so those URLs keep working. The share image is already mirrored at the same path in `public/`.

The build also writes `llms.txt` and `llms-full.txt`.

## Hosting (Vercel)

Import the repo with the default settings; `vercel.json` sets the Vite build and the `dist/client` output. Every route is prerendered to its own `index.html`, so refreshing or deep-linking any page loads the real page. `trailingSlash` adds the slash WordPress adds (`/contact` → `/contact/`), `/sitemap.xml` 301s to the Yoast index, and unknown URLs get `404.html` with a real 404 status.

## Contact form (Resend)

`/contact/` posts JSON to `/api/contact` (a Vercel function). The function emails the enquiry to HCRM's team through Resend: plain text only, a one-line subject, and Reply goes straight to the visitor. Nothing leaves the browser for a third party, so the CSP's `connect-src` is just `'self'`.

The checks match the BHCA and New Iron forms:
- same-site requests only;
- JSON of at most 16 KB;
- a hidden honeypot field;
- at most 5 submissions per visitor per 10 minutes;
- every field cleaned and capped in length;
- the PHI guard runs again on the server, so a message with member identifiers is refused even if the browser check is skipped.

Setup:
1. In Resend → **Domains**, add `hcrm.net` and put the SPF and DKIM records it shows in hcrm.net's DNS. Wait for "Verified".
2. In Resend → **API Keys**, create a key with **Sending access** only, for that domain.
3. In Vercel → Settings → Environment Variables (Production), add these:
   - `RESEND_API_KEY`
   - optionally `RESEND_FROM`; the default is `HCRM Website <website@hcrm.net>`
   - optionally `CONTACT_TO`, comma-separated; the default is `info@hcrm.net`

   Then redeploy.
4. Send a test enquiry from `/contact/` and reply to it, to confirm Reply-To reaches the sender.

Without `RESEND_API_KEY`, the function answers `dryRun: true` and logs only which fields were filled in, never their values. The thank-you screen then says nothing was sent. `npm run dev` runs the same function at `/api/contact`; put `RESEND_API_KEY` in `.env.local` to send real email locally.

## Open items for the client

- 1200×630 share image (currently the live site's logo URL, as Yoast uses today)
- Confirm the "12 to 18 months ahead" claim on the connectivity section (from a client meeting; HRM's published forecast window is 12 months)
- Privacy policy text (`src/pages/Misc.tsx`); the terms are ported from hcrm.net
- Resend: verify `hcrm.net` in Resend and confirm who should receive enquiries (`CONTACT_TO`, default info@hcrm.net)
- Sanity: create the project and invite HCRM's editors (docs/CMS.md → One-time setup)
- Confirm the Blue Cross / Medicaid wording on the Health Plans page (from client meeting notes, not hcrm.net)
- Partner URLs for Pluritem, Upswing and AARC 360 (the live site links them to `#`)
- Pharma line of business and the "5 products with variants" — details needed
- Photography: the demo hotlinks Unsplash images (`src/data/photos.ts`, free under the Unsplash License). Replace with HCRM's own photos, or self-host licensed ones, before launch
- Client roster on the home page (`clients` in `src/data/site.ts`) uses only the organizations and details in hcrm.net testimonials; confirm each client is happy to be named this prominently
