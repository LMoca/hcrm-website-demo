/**
 * HCRM's content studio. Built into the site at a secret address (studio/basePath.ts, docs/CMS.md), the same design
 * as the BHCA and New Iron Studios. Project and dataset come from env so the same code serves staging and production.
 * Kept simple for editors: a Home screen first, plain-language menus, the site's look.
 */
import { createElement } from 'react';
import { defineConfig, type StringInputProps } from 'sanity';
import { structureTool } from 'sanity/structure';
import { CogIcon } from '@sanity/icons/Cog';
import { LinkInput, isLinkField } from './plugins/linkInput';
import { schemaTypes, SINGLETONS } from './schemaTypes';
import { structure, settingsStructure } from './structure';
import { withLiveNote } from './plugins/publish';
import { AccessGuard } from './plugins/access';
import { hcrmHome } from './plugins/home';
import { theme } from './theme';
import { basePath } from './basePath';

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || 'not-set';
const dataset = process.env.SANITY_STUDIO_DATASET || 'production';

export default defineConfig({
  name: 'hcrm',
  title: 'HCRM Website',
  icon: () => createElement('img', { src: `${basePath}/static/mark.png`, alt: '', style: { width: '100%', height: '100%', objectFit: 'contain' } }),
  projectId,
  dataset,
  // a look-around copy with no Sanity project: `npm run studio:demo` points the Studio at a local stand-in
  // (scripts/studio-demo.mjs). Never set on real builds.
  ...(process.env.SANITY_STUDIO_API_HOST ? { apiHost: process.env.SANITY_STUDIO_API_HOST } : {}),
  theme,
  // As in the BHCA and New Iron Studios: Releases, scheduling and Tasks are paid Sanity features (on the free plan
  // they'd only show an upgrade prompt), and Sanity's product announcements are for developers.
  releases: { enabled: false },
  scheduledDrafts: { enabled: false },
  scheduledPublishing: { enabled: false },
  tasks: { enabled: false },
  announcements: { enabled: false },
  // sign in with Google (HCRM's work accounts) or an email and password; GitHub is for developers
  auth: { loginMethod: 'token', providers: (prev) => prev.filter((p) => p.name === 'sanity' || p.name === 'google') },
  // only @hcrm.net accounts (and SANITY_STUDIO_ALLOWED_EMAILS) get past the sign-in (plugins/access.tsx)
  studio: { components: { layout: (props) => createElement(AccessGuard, null, props.renderDefault(props)) } },
  // Home · Content · Settings; Home comes first, so it's where editors land
  plugins: [hcrmHome(), structureTool({ title: 'Content', structure }), structureTool({ name: 'settings', title: 'Settings', icon: CogIcon, structure: settingsStructure })],
  // link boxes fix what editors paste (linkedin.com/… → https://linkedin.com/…) when they leave the box
  form: { components: { input: (props) => (isLinkField(props) ? createElement(LinkInput, props as StringInputProps) : props.renderDefault(props)) } },
  schema: {
    types: schemaTypes,
    // settings exist once: they can't be created or duplicated from the "new document" menu.
    // "New FAQ" inside a section's list starts with that section already chosen.
    templates: (templates) => [
      ...templates.filter(({ schemaType }) => !SINGLETONS.includes(schemaType)),
      { id: 'faq-in-group', title: 'FAQ', schemaType: 'faq', parameters: [{ name: 'group', type: 'string' }], value: (p: { group: string }) => ({ group: p.group }) },
    ],
  },
  document: {
    // no comment bubbles beside every field (as in the BHCA and New Iron Studios)
    comments: { enabled: false },
    // Publish everywhere says when the site updates. Settings can't be deleted or duplicated; the posts migrated
    // from hcrm.net can't be deleted or unpublished, so their addresses keep working (they can still be edited).
    actions: (prev, ctx) => {
      const input = prev.map((a) => (a.action === 'publish' ? withLiveNote(a) : a));
      if (SINGLETONS.includes(ctx.schemaType)) return input.filter(({ action }) => action && ['publish', 'discardChanges', 'restore'].includes(action));
      if (ctx.schemaType === 'post' && ctx.documentId?.startsWith('post-hcrm-')) return input.filter(({ action }) => !['delete', 'unpublish'].includes(action ?? ''));
      return input;
    },
    newDocumentOptions: (prev, { creationContext }) => (creationContext.type === 'global' ? prev.filter((t) => !SINGLETONS.includes(t.templateId)) : prev),
  },
});
