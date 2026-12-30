import type { StructureBuilder, StructureResolver } from 'sanity/structure';
import { DocumentTextIcon } from '@sanity/icons/DocumentText';
import { InfoOutlineIcon } from '@sanity/icons/InfoOutline';
import { TagIcon } from '@sanity/icons/Tag';
import { ThListIcon } from '@sanity/icons/ThList';
import { HomeIcon } from '@sanity/icons/Home';
import { menuComponent, menuPane, type MenuGroup } from './plugins/menu';
import { FAQ_GROUPS } from './schemaTypes';

/** A list of one kind of item, in the order given (newest first for posts). */
const list = (S: StructureBuilder, type: string, title: string, order?: { field: string; direction: 'asc' | 'desc' }) => {
  const l = S.documentTypeList(type).title(title);
  return order ? l.defaultOrdering([order]) : l;
};
const byOrder = { field: 'order', direction: 'asc' } as const;

/**
 * Editors see the site the way they think about it, in sections that fold, as in the BHCA and New Iron Studios
 * (their structure.ts): what they write most, then the lists around the site, then how posts are organized.
 * Website details (phone, email, LinkedIn) are under Settings.
 */
const GROUPS: MenuGroup[] = [
  {
    title: 'Write',
    items: [{ id: 'post', title: 'Blog Posts', hint: 'Case studies, white papers, news (Resources)', icon: DocumentTextIcon, count: 'post', child: (S) => list(S, 'post', 'Blog Posts', { field: 'published', direction: 'desc' }) }],
  },
  {
    title: 'Around the site',
    items: [
      {
        id: 'faqs',
        title: 'FAQs',
        hint: 'Questions and answers, by section',
        icon: InfoOutlineIcon,
        count: 'faq',
        child: (S) =>
          S.list()
            .title('FAQs by Section')
            .items(
              FAQ_GROUPS.map((g) =>
                S.listItem()
                  .title(g)
                  .id(`faq-${g.replace(/\W+/g, '-').toLowerCase()}`)
                  .icon(InfoOutlineIcon)
                  .child(S.documentList().title(g).schemaType('faq').filter('_type == "faq" && group == $group').params({ group: g }).defaultOrdering([byOrder]).initialValueTemplates([S.initialValueTemplateItem('faq-in-group', { group: g })])),
              ),
            ),
      },
      { id: 'guidelineGroup', title: 'Clinical Guidelines', hint: 'The guidelines table in the white paper', icon: ThListIcon, count: 'guidelineGroup', child: (S) => list(S, 'guidelineGroup', 'Clinical Guidelines', byOrder) },
    ],
  },
  {
    title: 'Organize',
    items: [{ id: 'topic', title: 'Blog Topics', hint: 'Topics posts are filed under', icon: TagIcon, count: 'topic', child: (S) => list(S, 'topic', 'Blog Topics', byOrder) }],
  },
];

const SETTINGS: MenuGroup[] = [
  {
    title: 'Website',
    items: [{ id: 'settings', title: 'Website Details', hint: 'Phone, email, LinkedIn, description', icon: HomeIcon, child: (S) => S.document().schemaType('settings').documentId('settings').title('Website Details') }],
  },
];

const ContentMenu = menuComponent('content', GROUPS);
const SettingsMenu = menuComponent('settings', SETTINGS);

export const structure: StructureResolver = (S) => menuPane(S, 'content', 'Content', GROUPS, ContentMenu) as never;
export const settingsStructure: StructureResolver = (S) => menuPane(S, 'settings', 'Settings', SETTINGS, SettingsMenu) as never;
