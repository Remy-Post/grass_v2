import type { Language } from '@lawnguy/brand';
import websiteJson from '../../../../website.json';

/** The parts of website.json that are not edited in the admin panel. The rest is read in site-content.ts. */

type Copy = { headline: string; body: string };
type SeoPage = 'home' | 'services' | 'about' | 'contact' | 'quoteVisit';

export type PageCopy = {
  home: { ownerNote: Copy };
  services: Copy;
  about: Copy;
  contact: Copy;
  quoteVisit: Copy;
};

export type SeoCopy = {
  titleTags: Record<SeoPage, string>;
  metaDescriptions: Record<SeoPage, string>;
};

export const pageCopy: Record<Language, PageCopy> = {
  en: websiteJson.pageCopy,
  fr: websiteJson.pageCopyFr,
};

export const seoCopy: Record<Language, SeoCopy> = {
  en: websiteJson.seoSpec,
  fr: websiteJson.seoSpec.fr,
};

/** What the site shows when the database cannot be reached */
export const savedContent = {
  siteSettings: websiteJson.siteSettings as unknown,
  content: websiteJson.contentCollections as Record<string, unknown[]>,
};
