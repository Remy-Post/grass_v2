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

export function buildMetadata(page: PageKey, path: string, lang: Language): Metadata {
  const title = seoCopy[lang].titleTags[page];
  const description = seoCopy[lang].metaDescriptions[page];
  const image = {
    url: '/images/share.jpg',
    width: 1200,
    height: 630,
    alt: messages[lang].shareAlt,
  };

  return {
    // The home title already carries the business name. The layout adds it to the others.
    title: page === 'home' ? { absolute: title } : title,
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
