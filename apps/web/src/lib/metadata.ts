import type { Metadata } from 'next';
import { seoSpec } from './website-data';

type PageKey = 'home' | 'services' | 'about' | 'contact' | 'quoteVisit';

const PAGE_PATHS: Record<PageKey, string> = {
  home: '/',
  services: '/services',
  about: '/about',
  contact: '/contact',
  quoteVisit: '/quote-visit',
};

export const SHARE_IMAGE = {
  url: '/images/share.jpg',
  width: 1200,
  height: 630,
  alt: 'A freshly mowed front lawn with straight stripes',
};

export function buildMetadata(page: PageKey): Metadata {
  const title = seoSpec.titleTags[page] ?? 'The Lawn Guy Bradford';
  const description = seoSpec.metaDescriptions[page] ?? '';
  const path = PAGE_PATHS[page];

  return {
    // The home title already carries the business name. The layout adds it to the others.
    title: page === 'home' ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      locale: 'en_CA',
      title,
      description,
      url: path,
      siteName: 'The Lawn Guy Bradford',
      images: [SHARE_IMAGE],
    },
    twitter: { card: 'summary_large_image', title, description, images: [SHARE_IMAGE] },
  };
}
