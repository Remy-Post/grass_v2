import { cache } from 'react';
import {
  ContentItem,
  SiteSettings as SiteSettingsSchema,
  byOrder,
  type ContentKind,
  type SiteSettings,
} from '@lawnguy/brand';
import * as website from './website-data';

/**
 * What the public pages show. It comes from the database, so edits in the admin panel appear on the
 * site. If the API cannot be reached the last good answer is used, and website.json before that.
 */

export const SITE_CONTENT_TAG = 'site-content';
const API_BASE = process.env.API_BASE_URL ?? 'http://localhost:3001';
const TIMEOUT_MS = 2500;

type Item<K extends ContentKind> = Extract<ContentItem, { kind: K }>;

export type SiteContent = {
  settings: SiteSettings;
  navItems: Item<'nav-items'>[];
  services: Item<'services'>[];
  addOns: Item<'add-ons'>[];
  processSteps: Item<'process-steps'>[];
  benefits: Item<'benefits'>[];
  transformations: Item<'transformations'>[];
  seasons: Item<'seasons'>[];
  faqs: Item<'faqs'>[];
  ctaBlocks: Item<'cta-blocks'>[];
  footerGroups: Item<'footer-groups'>[];
};

export const websiteContent: SiteContent = {
  settings: website.siteSettings,
  navItems: website.navItems,
  services: website.services,
  addOns: website.addOns,
  processSteps: website.processSteps,
  benefits: website.benefits,
  transformations: website.transformations,
  seasons: website.seasons,
  faqs: website.faqs,
  ctaBlocks: website.ctaBlocks,
  footerGroups: website.footerGroups,
};

type Payload = { siteSettings?: unknown; content?: Record<string, unknown[]> };

/** Checks an API answer piece by piece, so one bad edit cannot take a page down. */
export function readPayload(payload: Payload): SiteContent {
  const { content } = payload;
  if (!content || Object.keys(content).length === 0) throw new Error('The database has no content yet');

  const items = <K extends ContentKind>(kind: K): Item<K>[] =>
    (content[kind] ?? [])
      .flatMap((raw) => {
        const parsed = ContentItem.safeParse({ ...(raw as object), kind });
        if (parsed.success) return [parsed.data as Item<K>];
        console.warn(`Skipped an invalid ${kind} item`, parsed.error.issues[0]);
        return [];
      })
      .filter((item) => item.enabled)
      .sort(byOrder);

  const settings = SiteSettingsSchema.safeParse(payload.siteSettings);
  return {
    settings: settings.success ? settings.data : website.siteSettings,
    navItems: items('nav-items'),
    services: items('services'),
    addOns: items('add-ons'),
    processSteps: items('process-steps'),
    benefits: items('benefits'),
    transformations: items('transformations'),
    seasons: items('seasons'),
    faqs: items('faqs'),
    ctaBlocks: items('cta-blocks'),
    footerGroups: items('footer-groups'),
  };
}

let lastGood: SiteContent | undefined;

export const getSiteContent = cache(async (): Promise<SiteContent> => {
  try {
    const response = await fetch(`${API_BASE}/api/public/homepage`, {
      next: { revalidate: 60, tags: [SITE_CONTENT_TAG] },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`The content API returned ${response.status}`);
    lastGood = readPayload((await response.json()) as Payload);
    return lastGood;
  } catch (error) {
    console.warn('Using saved site content:', (error as Error).message);
    return lastGood ?? websiteContent;
  }
});
