// What HCRM's team has published in the CMS, in the site's own shapes, or null when no CMS is connected (the site
// then builds from its built-in content). Pulled before each build by scripts/cms-pull.mjs and handed over by
// vite.config.ts as __CMS__. See docs/CMS.md.
import type { Faq } from "./types";

export type CmsContent = {
  /** Settings → Website details: only the boxes that are filled in. */
  settings: Partial<Record<"email" | "phoneDisplay" | "phone" | "linkedin" | "tagline" | "defaultDescription", string>>;
  /** Blog posts, as src/data/resources.ts's Article (typed loosely here so the two files don't import each other). */
  posts: { slug: string; published: string }[];
  faqGroups: { title: string; items: Faq[] }[];
  homeFaqs: Faq[];
  guidelineGroups: { title: string; rows: { name: string; rationale: string }[] }[];
};

declare const __CMS__: CmsContent | null;

export const cms: CmsContent | null = typeof __CMS__ === "undefined" ? null : __CMS__;
