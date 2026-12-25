import type { Metadata } from 'next';
import type { Language } from '@lawnguy/brand';
import { messages } from '@/messages';
import { HTML_LANG, localHref } from './i18n';
import { seoCopy, type SeoCopy } from './website-data';

type PageKey = keyof SeoCopy['titleTags'];

/** Tells search engines that a page exists in both languages. */
export function alternates(lang: Language, path: string): Metadata['alternates'] {
  return {
    canonical: localHref(lang, path),
    languages: {
      [HTML_LANG.en]: path,
      [HTML_LANG.fr]: localHref('fr', path),
      'x-default': path,
    },
  };
}

export type PageWords = {
  title: string;
  description: string;
  /** The title already carries the business name. The layout adds it to the others. */
  whole?: boolean;
};

/** What search engines and shared links show for a page. */
export function buildMetadata(
  { title, description, whole = false }: PageWords,
  path: string,
  lang: Language,
): Metadata {
  const image = {
    url: '/images/share.jpg',
    width: 1200,
    height: 630,
    alt: messages[lang].shareAlt,
  };

  return {
    title: whole ? { absolute: title } : title,
    description,
    alternates: alternates(lang, path),
    openGraph: {
      type: 'website',
      locale: HTML_LANG[lang].replace('-', '_'),
      title,
      description,
      url: localHref(lang, path),
      siteName: 'The Lawn Guy Bradford',
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

/** The words for the main pages are in website.json. */
export const seoWords = (page: PageKey, lang: Language): PageWords => ({
  title: seoCopy[lang].titleTags[page],
  description: seoCopy[lang].metaDescriptions[page],
  whole: page === 'home',
});
