import { cache } from 'react';
import {
  ContentItem,
  SiteSettings as SiteSettingsSchema,
  byOrder,
  inFrench,
  settingsInFrench,
  type ContentKind,
  type Language,
  type SiteSettings,
} from '@lawnguy/brand';
import { messages, type Messages } from '@/messages';
import { pageCopy, savedContent, type PageCopy } from './website-data';

/**
 * What the public pages show. It comes from the database, so edits in the admin panel appear on the
 * site. If the API cannot be reached the last good answer is used, and website.json before that.
 */

export const SITE_CONTENT_TAG = 'site-content';
const API_BASE = process.env.API_BASE_URL ?? 'http://localhost:3001';
const TIMEOUT_MS = 2500;

type Item<K extends ContentKind> = Extract<ContentItem, { kind: K }>;

/** A choice in the quote form. Remy always gets the English value, whatever the visitor read. */
export type Choice = { value: string; label: string };
export type ServiceChoice = Choice & { slug: string };

export type SiteContent = {
  settings: SiteSettings;
  /** The services as choices in the quote form. A service page asks for its own by slug. */
  quoteServices: ServiceChoice[];
  lawnSizes: Choice[];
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

/** Everything a page needs, in one language */
export type Site = SiteContent & { lang: Language; t: Messages; copy: PageCopy };

type Payload = { siteSettings?: unknown; content?: Record<string, unknown[]> };

function translated<T>(english: T, toFrench: (value: T) => T, lang: Language, what: string): T {
  if (lang === 'en') return english;
  try {
    return toFrench(english);
  } catch (error) {
    console.warn(`Showing ${what} in English:`, (error as Error).message);
    return english;
  }
}

const choices = (values: string[], labels: string[]): Choice[] =>
  values.map((value, i) => ({ value, label: labels[i] ?? value }));

/** Checks an API answer piece by piece, so one bad edit cannot take a page down. */
export function readPayload(payload: Payload, lang: Language = 'en'): SiteContent {
  const { content } = payload;
  if (!content || Object.keys(content).length === 0)
    throw new Error('The database has no content yet');

  const items = <K extends ContentKind>(kind: K, language = lang): Item<K>[] =>
    (content[kind] ?? [])
      .flatMap((raw) => {
        const parsed = ContentItem.safeParse({ ...(raw as object), kind });
        if (parsed.success) {
          const { fr: _, ...item } = translated(
            parsed.data,
            inFrench,
            language,
            `${kind}/${parsed.data.slug}`,
          );
          return [item as Item<K>];
        }
        console.warn(`Skipped an invalid ${kind} item`, parsed.error.issues[0]);
        return [];
      })
      .filter((item) => item.enabled)
      .sort(byOrder);

  const settings = SiteSettingsSchema.safeParse(payload.siteSettings);
  const english = settings.success
    ? settings.data
    : SiteSettingsSchema.parse(savedContent.siteSettings);
  const { fr: _, ...shown } = translated(english, settingsInFrench, lang, 'the settings');
  const services = items('services');
  const englishNames = new Map(items('services', 'en').map(({ slug, data }) => [slug, data.name]));
  return {
    settings: shown,
    quoteServices: services.map(({ slug, data }) => ({
      slug,
      value: englishNames.get(slug)!,
      label: data.name,
    })),
    lawnSizes: choices(english.lawnSizes, shown.lawnSizes),
    navItems: items('nav-items'),
    services,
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

let lastGood: Payload | undefined;

const getPayload = cache(async (): Promise<Payload> => {
  try {
    const response = await fetch(`${API_BASE}/api/public/homepage`, {
      next: { revalidate: 60, tags: [SITE_CONTENT_TAG] },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`The content API returned ${response.status}`);
    const payload = (await response.json()) as Payload;
    readPayload(payload);
    return (lastGood = payload);
  } catch (error) {
    console.warn('Using saved site content:', (error as Error).message);
    return lastGood ?? savedContent;
  }
});

export const getSite = cache(
  async (lang: Language): Promise<Site> => ({
    ...readPayload(await getPayload(), lang),
    lang,
    t: messages[lang],
    copy: pageCopy[lang],
  }),
);
