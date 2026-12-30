/**
 * Content model, the same design as the BHCA and New Iron Studios, shaped to HCRM's site. Field names match what the
 * website reads (src/lib/cms-shape.ts turns them into the site's own Article, FAQ and guideline shapes), so
 * scripts/cms-pull.mjs can lay what editors publish over the built-in content.
 *
 * Guardrails are validation: the six posts migrated from hcrm.net keep their address (locked, and they can't be
 * deleted: sanity.config.ts), links are site paths or https only, and nothing an editor writes is raw HTML.
 */
import { defineArrayMember, defineField, defineType, type SlugIsUniqueValidator } from 'sanity';
import { EnvelopeIcon } from '@sanity/icons/Envelope';
import { CaseIcon } from '@sanity/icons/Case';
import reserved from '../reserved-paths.json';

export const SINGLETONS = ['settings'];

/** The FAQ page's sections, in order (src/data/faqs.ts). */
export const FAQ_GROUPS = ['About HCRM', 'Health Risk Monitor', 'Data, security & implementation', 'Healthcare predictive analytics, explained', 'Stop-loss, renewals & program ROI', 'Getting started'];

const linkRule = (v?: string) => (!v || /^\/(?!\/)\S*$/.test(v) || /^https:\/\/\S+$/.test(v) || /^(mailto|tel):\S+$/.test(v) ? true : 'Start with / for a page on this site, or https:// for another website.');

/* ---------- rich text for posts: the blocks HCRM's articles already use, plus pictures, quotes and buttons ---------- */
const body = defineField({
  name: 'body',
  title: 'Article',
  type: 'array',
  group: 'write',
  description: 'Write here. Use the + button for a picture, a table, a chart note, footnotes, a contact card, a pull quote, a highlighted box or a button. For a footnote marker, type {^1} where it goes and add the note in a Footnotes block.',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        { title: 'Normal', value: 'normal' },
        { title: 'Heading', value: 'h2' },
        { title: 'Subheading', value: 'h3' },
      ],
      lists: [
        { title: 'Bullets', value: 'bullet' },
        { title: 'Numbered', value: 'number' },
      ],
      marks: {
        decorators: [
          { title: 'Bold', value: 'strong' },
          { title: 'Italic', value: 'em' },
        ],
        annotations: [
          defineArrayMember({
            name: 'link',
            type: 'object',
            title: 'Link',
            fields: [defineField({ name: 'href', title: 'Where it goes', type: 'string', description: 'A page on this site like /contact/, or a full https:// address.', validation: (r) => r.required().custom(linkRule) })],
          }),
        ],
      },
    }),
    defineArrayMember({
      type: 'image',
      options: { hotspot: true },
      fields: [
        defineField({ name: 'alt', type: 'string', title: 'Alt text', description: 'What the image shows, for people who can’t see it.', validation: (r) => r.required() }),
        defineField({ name: 'caption', type: 'string' }),
      ],
    }),
    defineArrayMember({
      name: 'dataTable',
      title: 'Table',
      type: 'object',
      fields: [
        defineField({ name: 'caption', type: 'string', description: 'A short label above the table, e.g. “Diagnosis and pharmacy prior cost models”.' }),
        defineField({ name: 'col1', title: 'First column heading', type: 'string', validation: (r) => r.required() }),
        defineField({ name: 'col2', title: 'Second column heading', type: 'string', validation: (r) => r.required() }),
        defineField({
          name: 'rows',
          type: 'array',
          of: [defineArrayMember({ type: 'object', name: 'row', fields: [defineField({ name: 'a', title: 'First column', type: 'string' }), defineField({ name: 'b', title: 'Second column', type: 'string' })], preview: { select: { title: 'a', subtitle: 'b' } } })],
        }),
      ],
      preview: { select: { title: 'caption', rows: 'rows' }, prepare: ({ title, rows }) => ({ title: title || 'Table', subtitle: `Table · ${rows?.length ?? 0} rows` }) },
    }),
    defineArrayMember({
      name: 'chartNote',
      title: 'Chart note',
      type: 'object',
      description: 'For a chart in the PDF that the page can’t show: what it shows, in a sentence or two.',
      fields: [defineField({ name: 'title', type: 'string', validation: (r) => r.required() }), defineField({ name: 'text', type: 'text', rows: 3, validation: (r) => r.required() })],
      preview: { select: { title: 'title', subtitle: 'text' }, prepare: ({ title, subtitle }) => ({ title: `Chart: ${title ?? ''}`, subtitle }) },
    }),
    defineArrayMember({
      name: 'footnotes',
      title: 'Footnotes',
      type: 'object',
      description: 'Note 1 is what {^1} in the text links to, and so on.',
      fields: [defineField({ name: 'items', title: 'Notes', type: 'array', of: [{ type: 'text', rows: 2 }], validation: (r) => r.required().min(1) })],
      preview: { select: { items: 'items' }, prepare: ({ items }) => ({ title: 'Footnotes', subtitle: `${items?.length ?? 0} notes` }) },
    }),
    defineArrayMember({
      name: 'contactCard',
      title: 'Contact card',
      type: 'object',
      description: 'Who to contact about this article.',
      fields: [
        defineField({ name: 'name', type: 'string', validation: (r) => r.required() }),
        defineField({ name: 'email', type: 'string', validation: (r) => r.required().email() }),
        defineField({ name: 'phone', type: 'string', description: 'As shown, e.g. (773) 782-6466' }),
      ],
      preview: { select: { title: 'name', subtitle: 'email' }, prepare: ({ title, subtitle }) => ({ title: `Contact: ${title ?? ''}`, subtitle }) },
    }),
    defineArrayMember({
      name: 'guidelinesTable',
      title: 'Clinical guidelines table',
      type: 'object',
      description: 'Shows the HRM clinical guidelines, by condition. Edit them in Content → Clinical Guidelines.',
      fields: [defineField({ name: 'note', type: 'string', hidden: true, initialValue: 'guidelines' })],
      preview: { prepare: () => ({ title: 'Clinical guidelines table', subtitle: 'From Content → Clinical Guidelines' }) },
    }),
    defineArrayMember({
      name: 'pullQuote',
      title: 'Pull quote',
      type: 'object',
      fields: [defineField({ name: 'quote', type: 'text', rows: 3, validation: (r) => r.required() }), defineField({ name: 'attribution', type: 'string', description: 'Optional: who said it.' })],
      preview: { select: { title: 'quote', subtitle: 'attribution' }, prepare: ({ title, subtitle }) => ({ title: `“${title ?? ''}”`, subtitle: subtitle || 'Pull quote' }) },
    }),
    defineArrayMember({
      name: 'callout',
      title: 'Highlighted box',
      type: 'object',
      fields: [
        defineField({ name: 'kind', type: 'string', initialValue: 'takeaway', options: { list: [{ title: 'Key takeaway', value: 'takeaway' }, { title: 'Tip', value: 'tip' }, { title: 'Note', value: 'note' }], layout: 'radio' } }),
        defineField({ name: 'title', type: 'string' }),
        defineField({ name: 'text', type: 'text', rows: 4, validation: (r) => r.required() }),
      ],
      preview: { select: { title: 'title', subtitle: 'kind' } },
    }),
    defineArrayMember({
      name: 'cta',
      title: 'Button',
      type: 'object',
      fields: [
        defineField({ name: 'label', title: 'Button text', type: 'string', description: 'e.g. “Start a conversation”', validation: (r) => r.required().max(60) }),
        defineField({ name: 'href', title: 'Where it goes', type: 'string', description: 'A page on this site, like /contact/, or a full https:// address.', validation: (r) => r.required().custom(linkRule) }),
      ],
      preview: { select: { title: 'label', subtitle: 'href' }, prepare: ({ title, subtitle }) => ({ title: `Button: ${title ?? ''}`, subtitle }) },
    }),
  ],
});

/** A post's address must not clash with one of the site's pages, a redirect from hcrm.net or another post. */
const addressIsFree: SlugIsUniqueValidator = async (slug, { document, getClient }) => {
  if ((reserved as string[]).includes(slug)) return false;
  const id = (document?._id ?? '').replace(/^drafts\./, '');
  const n = await getClient({ apiVersion: '2024-06-01' }).fetch<number>(`count(*[_type == "post" && slug.current == $slug && !(_id in [$id, $draft])])`, { slug, id, draft: `drafts.${id}` });
  return n === 0;
};

export const schemaTypes = [
  /* ================= Blog posts (hcrm.net/resources/) ================= */
  defineType({
    name: 'post',
    title: 'Blog post',
    type: 'document',
    groups: [
      { name: 'write', title: 'Write', default: true },
      { name: 'details', title: 'Details' },
      { name: 'search', title: 'Search & sharing' },
    ],
    fields: [
      defineField({ name: 'title', type: 'string', group: 'write', validation: (r) => r.required().max(110) }),
      defineField({ name: 'summary', title: 'Summary', type: 'text', rows: 3, group: 'write', description: 'Shown under the title, on the Resources page and in search results. One or two sentences, up to 160 characters.', validation: (r) => r.required().max(170).warning('Long summaries get cut off in search results.') }),
      body,
      defineField({ name: 'pdf', title: 'PDF', type: 'file', group: 'write', options: { accept: 'application/pdf' }, description: 'Optional. A white paper, press release or study to download. The page gets “Download the PDF” buttons.' }),
      defineField({ name: 'pdfPath', title: 'PDF (from hcrm.net)', type: 'string', group: 'write', readOnly: true, hidden: ({ document }) => !document?.pdfPath, description: 'The PDF this post had on hcrm.net, kept at the same address. Upload a PDF above to replace it.' }),
      defineField({ name: 'pdfLabel', title: 'What the PDF is', type: 'string', group: 'write', description: 'In plain words, e.g. “white paper”, “press release”, “study”. Used in “Full text of the white paper”.', hidden: ({ document }) => !document?.pdf && !document?.pdfPath }),
      defineField({
        name: 'source',
        title: 'The Article is',
        type: 'string',
        group: 'write',
        initialValue: 'post',
        options: { layout: 'radio', list: [{ title: 'Written for the website', value: 'post' }, { title: 'The text of the PDF', value: 'pdf' }] },
        hidden: ({ document }) => !document?.pdf && !document?.pdfPath,
        description: '“The text of the PDF” puts “Full text of the …” above the article.',
      }),
      defineField({ name: 'slug', title: 'Web address', type: 'slug', group: 'details', options: { source: 'title', maxLength: 96, isUnique: addressIsFree }, readOnly: ({ document }) => Boolean(document?.legacy), validation: (r) => r.required(), description: 'The post’s address: hcrm.net/<address>/. Posts from hcrm.net keep their original address and can’t be renamed, so links to them keep working.' }),
      defineField({ name: 'topic', type: 'reference', group: 'details', to: [{ type: 'topic' }], description: 'Shown on the Resources page and the article.', validation: (r) => r.required() }),
      defineField({ name: 'published', title: 'Published', type: 'datetime', group: 'details', initialValue: () => new Date().toISOString(), validation: (r) => r.required() }),
      defineField({ name: 'modified', title: 'Last meaningfully updated', type: 'datetime', group: 'details', description: 'Optional. Set it when you revise the article; search engines show it. Leave it empty for a new post.' }),
      defineField({ name: 'seoTitle', title: 'Search title', type: 'string', group: 'search', description: 'Optional. Defaults to the title; “ – HCRM” is added at the end. Keep the whole thing within 60 characters.', validation: (r) => r.max(55).warning('Over 55 characters gets cut off in search results.') }),
      defineField({ name: 'legacy', type: 'boolean', hidden: true }),
    ],
    orderings: [{ title: 'Newest first', name: 'dateDesc', by: [{ field: 'published', direction: 'desc' }] }],
    preview: {
      select: { title: 'title', date: 'published', topic: 'topic.name' },
      prepare: ({ title, date, topic }) => ({ title, subtitle: [topic, date ? new Date(date).toLocaleDateString('en-US', { dateStyle: 'medium' }) : 'Not dated'].filter(Boolean).join(' · ') }),
    },
  }),

  defineType({
    name: 'topic',
    title: 'Blog topic',
    type: 'document',
    fields: [
      defineField({ name: 'name', type: 'string', description: 'e.g. “White paper”, “Case study”', validation: (r) => r.required() }),
      defineField({ name: 'order', type: 'number', description: 'Lower numbers come first.' }),
    ],
    orderings: [{ title: 'Order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
    preview: { select: { title: 'name' } },
  }),

  /* ================= FAQs (the Resources → FAQ page, and the answers search engines quote) ================= */
  defineType({
    name: 'faq',
    title: 'FAQ',
    type: 'document',
    fields: [
      defineField({ name: 'group', title: 'Section', type: 'string', options: { list: FAQ_GROUPS.map((g) => ({ title: g, value: g })), layout: 'radio' }, validation: (r) => r.required() }),
      defineField({ name: 'question', type: 'string', validation: (r) => r.required() }),
      defineField({ name: 'answer', type: 'text', rows: 6, description: 'Write it so it makes sense on its own: name HCRM or Health Risk Monitor. Search engines and AI assistants quote it word for word. Never put member or patient information here.', validation: (r) => r.required() }),
      defineField({ name: 'order', type: 'number', description: 'Lower numbers come first within the section.' }),
      defineField({ name: 'onHome', title: 'Also show on the home page', type: 'boolean', initialValue: false, description: 'The home page shows the questions switched on here (five at most), in section and order order.' }),
    ],
    orderings: [{ title: 'Order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
    preview: { select: { title: 'question', subtitle: 'group', home: 'onHome' }, prepare: ({ title, subtitle, home }) => ({ title, subtitle: home ? `${subtitle} · on the home page` : subtitle }) },
  }),

  /* ================= Clinical guidelines (the table in the Chronic Impact Score white paper) ================= */
  defineType({
    name: 'guidelineGroup',
    title: 'Clinical guideline group',
    type: 'document',
    fields: [
      defineField({ name: 'title', title: 'Condition or category', type: 'string', validation: (r) => r.required() }),
      defineField({ name: 'order', type: 'number' }),
      defineField({
        name: 'rows',
        title: 'Guidelines',
        type: 'array',
        of: [defineArrayMember({ type: 'object', name: 'guideline', fields: [defineField({ name: 'name', title: 'Guideline', type: 'string', validation: (r) => r.required() }), defineField({ name: 'rationale', title: 'Clinical rationale', type: 'text', rows: 3, validation: (r) => r.required() })], preview: { select: { title: 'name', subtitle: 'rationale' } } })],
      }),
    ],
    orderings: [{ title: 'Order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
    preview: { select: { title: 'title', rows: 'rows' }, prepare: ({ title, rows }) => ({ title, subtitle: `${rows?.length ?? 0} guidelines` }) },
  }),

  /* ================= Settings ================= */
  defineType({
    name: 'settings',
    title: 'Website details',
    type: 'document',
    groups: [
      { name: 'contact', title: 'Phone, email & links', icon: EnvelopeIcon, default: true },
      { name: 'company', title: 'Company', icon: CaseIcon },
    ],
    fields: [
      defineField({ name: 'email', title: 'Email', type: 'string', group: 'contact', validation: (r) => r.email() }),
      defineField({ name: 'phoneDisplay', title: 'Phone (as shown)', type: 'string', group: 'contact', description: 'e.g. (773) 782-6466' }),
      defineField({ name: 'phone', title: 'Phone (for dialing)', type: 'string', group: 'contact', description: 'With the country code, e.g. +1-773-782-6466', validation: (r) => r.regex(/^\+[\d-]{10,17}$/, { name: 'phone number' }).error('Use + and digits, e.g. +1-773-782-6466') }),
      defineField({ name: 'linkedin', title: 'LinkedIn page', type: 'url', group: 'contact', validation: (r) => r.uri({ scheme: ['https'] }) }),
      defineField({ name: 'tagline', type: 'string', group: 'company' }),
      defineField({ name: 'defaultDescription', title: 'One-sentence description', type: 'text', rows: 3, group: 'company', description: 'Used by search engines and AI assistants to describe HCRM, wherever a page has no description of its own.' }),
    ],
    preview: { prepare: () => ({ title: 'Website details' }) },
  }),
];
