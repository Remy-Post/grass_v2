import type { MetadataRoute } from 'next';
import { LANGUAGES } from '@lawnguy/brand';
import { HTML_LANG, localHref } from '@/lib/i18n';
import { getSite } from '@/lib/site-content';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://lawnguybradford.ca';

export const revalidate = 60;

/** Every page somebody could look for, with how much it matters. */
const PAGES: Record<string, number> = {
  '/': 1,
  '/services': 0.9,
  '/before-and-after': 0.7,
  '/quote-visit': 0.7,
  '/about': 0.7,
  '/service-area': 0.7,
  '/faq': 0.6,
  '/contact': 0.8,
  '/partner': 0.3,
  '/terms': 0.3,
  '/privacy': 0.3,
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { services } = await getSite('en');
  const pages = [
    ...Object.entries(PAGES),
    ...services.map(({ slug }) => [`/services/${slug}`, 0.8] as const),
  ];
  return pages.flatMap(([path, priority]) => {
    const languages = Object.fromEntries(
      LANGUAGES.map((lang) => [HTML_LANG[lang], SITE_URL + localHref(lang, path)]),
    );
    return LANGUAGES.map((lang) => ({
      url: SITE_URL + localHref(lang, path),
      priority,
      alternates: { languages },
    }));
  });
}
