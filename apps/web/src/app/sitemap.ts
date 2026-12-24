import type { MetadataRoute } from 'next';
import { LANGUAGES } from '@lawnguy/brand';
import { HTML_LANG, localHref } from '@/lib/i18n';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://lawnguybradford.ca';

const PAGES = [
  { path: '/', priority: 1, changeFrequency: 'weekly' },
  { path: '/services', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/about', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/quote-visit', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/contact', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/partner', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/privacy', priority: 0.3, changeFrequency: 'yearly' },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return PAGES.flatMap(({ path, ...page }) => {
    const languages = Object.fromEntries(
      LANGUAGES.map((lang) => [HTML_LANG[lang], SITE_URL + localHref(lang, path)]),
    );
    return LANGUAGES.map((lang) => ({
      url: SITE_URL + localHref(lang, path),
      lastModified,
      ...page,
      alternates: { languages },
    }));
  });
}
