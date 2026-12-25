import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest';
import { LANGUAGES } from '@lawnguy/brand';
import { disallowedPhrases } from '../lib/brand-data.js';
import { localHref } from '../lib/i18n.js';
import type { LangProps } from '../lib/public-page.js';

vi.mock('../styles/tour.css', () => ({}));

import HomePage from '../app/[lang]/page.js';
import ServicesPage from '../app/[lang]/services/page.js';
import AboutPage from '../app/[lang]/about/page.js';
import ContactPage from '../app/[lang]/contact/page.js';
import QuoteVisitPage from '../app/[lang]/quote-visit/page.js';
import PrivacyPage from '../app/[lang]/privacy/page.js';
import PartnerPage from '../app/[lang]/partner/page.js';
import TermsPage from '../app/[lang]/terms/page.js';
import FaqPage from '../app/[lang]/faq/page.js';
import ServiceAreaPage from '../app/[lang]/service-area/page.js';
import BeforeAndAfterPage from '../app/[lang]/before-and-after/page.js';
import ThankYouPage from '../app/[lang]/thank-you/page.js';
import OfflinePage from '../app/[lang]/offline/page.js';
import ServicePage, { generateStaticParams } from '../app/[lang]/services/[slug]/page.js';
import MissingPage from '../app/[lang]/404/page.js';
import sitemap from '../app/sitemap.js';
import { config } from '../middleware.js';

const PAGES: Record<string, (props: LangProps) => ReactNode | Promise<ReactNode>> = {
  '/': HomePage,
  '/services': ServicesPage,
  '/about': AboutPage,
  '/contact': ContactPage,
  '/quote-visit': QuoteVisitPage,
  '/privacy': PrivacyPage,
  '/partner': PartnerPage,
  '/terms': TermsPage,
  '/faq': FaqPage,
  '/service-area': ServiceAreaPage,
  '/before-and-after': BeforeAndAfterPage,
  '/thank-you': ThankYouPage,
  '/offline': OfflinePage,
  '/404': MissingPage,
};
for (const slug of [
  'mowing',
  'trimming-edging',
  'leaf-cleanup',
  'seasonal-cleanup',
  'seeding-fertilizing',
  'garden-maintenance',
]) {
  PAGES[`/services/${slug}`] = async ({ params }) =>
    ServicePage({ params: Promise.resolve({ ...(await params), slug }) });
}
/** Pages without an address of their own. Their language switch goes to the home pages. */
const NOWHERE = new Set(['/offline', '/404']);
const PUBLIC_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../public');
const html: Record<string, string> = {};

/** The words a visitor or a screen reader gets, with styles, scripts and tags taken out. */
function words(page: string): string {
  const spoken = [...page.matchAll(/\s(?:alt|aria-label|placeholder)="([^"]*)"/g)].map(
    ([, text]) => text,
  );
  return [page.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' '), ...spoken]
    .join(' ')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ');
}

// The pages are rendered in January and in July, because the site changes with the season.
describe.each(['2027-01-15', '2027-07-15'])('every public page on %s', (day) => {
  beforeAll(async () => {
    vi.useFakeTimers({ now: new Date(`${day}T12:00:00`), toFake: ['Date'] });
    // No database: the pages must work from website.json alone.
    vi.stubGlobal('fetch', () => Promise.reject(new Error('The API is down')));
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    for (const lang of LANGUAGES) {
      const props = { params: Promise.resolve({ lang }) };
      for (const [path, page] of Object.entries(PAGES)) {
        html[localHref(lang, path)] = renderToStaticMarkup(await page(props));
      }
    }
  });
  afterAll(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const routes = LANGUAGES.flatMap((lang) =>
    Object.keys(PAGES).map((path) => localHref(lang, path)),
  );
  const french = routes.filter((route) => route.startsWith('/fr'));

  test.each(routes)('%s has one main heading and unique ids', (route) => {
    expect(html[route]!.match(/<h1[\s>]/g)).toHaveLength(1);
    const ids = [...html[route]!.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  test.each(routes)('%s claims nothing that is not true', (route) => {
    const text = words(html[route]!).toLowerCase();
    for (const phrase of disallowedPhrases) expect(text).not.toContain(phrase.toLowerCase());
    expect(text).not.toMatch(
      /insur|testimonial|reviews?\b|\bstars?\b|licen[cs]ed|certified|guarantee/,
    );
    expect(text).not.toMatch(
      /\bgrubs?\b|\bpests?\b|pesticide|herbicide|weed (control|treatment|spray)|weed-free/,
    );
    expect(text).not.toMatch(
      /assur(é|ance)|témoignage|\bavis\b|étoiles|permis|certifi|garanti|satisfaction/,
    );
    expect(text).not.toMatch(/vers blancs|parasites?|mauvaises herbes|insectes/);
    expect(text).not.toMatch(/\$\s?\d|\d\s?\$/);
    expect(text).not.toMatch(/undefined|\[object|lorem|\{\w+\}/);
  });

  test.each(routes)('%s links only to places that exist', (route) => {
    for (const [, href] of html[route]!.matchAll(/<a [^>]*href="([^"]*)"/g)) {
      if (/^(https:|sms:|tel:|mailto:)/.test(href!)) continue;
      const [target, id] = href!.replace(/\?service=[\w-]+/, '').split('#');
      const page = html[target || route];
      expect(page, href).toBeDefined();
      if (id) expect(page, href).toContain(`id="${id}"`);
    }
  });

  test.each(routes)('%s uses only pictures that exist', (route) => {
    const decoded = html[route]!.replace(/%2F/g, '/');
    const files = new Set(
      [...decoded.matchAll(/\/(?:tour|images)\/[\w.-]+\.(?:webp|avif|jpg|png)/g)].map(
        ([file]) => file,
      ),
    );
    for (const file of files) expect(existsSync(path.join(PUBLIC_DIR, file)), file).toBe(true);
  });

  test('pages with example pictures say so', () => {
    for (const route of ['/', '/services', '/services/mowing', '/before-and-after', '/about']) {
      expect(words(html[route]!)).toMatch(/example/i);
      expect(words(html[localHref('fr', route)]!)).toMatch(/exemple/i);
    }
  });

  test('only the contact page has the form, and the others lead to it', () => {
    for (const route of routes) {
      const isContact = route.endsWith('/contact');
      expect(html[route]!.includes('id="serviceNeed"'), route).toBe(isContact);
      if (!isContact) expect(html[route], route).toMatch(/href="(\/fr)?\/contact/);
    }
  });

  test('a service page asks the form for its own service, and the form knows it by that name', () => {
    for (const slug of ['mowing', 'garden-maintenance']) {
      expect(html[`/services/${slug}`]).toContain(`href="/contact?service=${slug}"`);
      expect(html[`/fr/services/${slug}`]).toContain(`href="/fr/contact?service=${slug}"`);
    }
  });

  test('every service has a page, and the site map lists every page worth finding', async () => {
    const slugs = (await generateStaticParams()).map(({ slug }) => `/services/${slug}`);
    expect(Object.keys(PAGES).filter((path) => path.startsWith('/services/'))).toEqual(slugs);
    const listed = (await sitemap()).map(({ url }) => new URL(url).pathname);
    const unlisted = ['/thank-you', '/offline', '/404'];
    expect(new Set(listed)).toEqual(
      new Set(
        LANGUAGES.flatMap((lang) =>
          Object.keys(PAGES)
            .filter((path) => !unlisted.includes(path))
            .map((path) => localHref(lang, path)),
        ),
      ),
    );
  });

  test('only an address without a page goes to the 404 page', () => {
    const [matcher] = config.matcher;
    const goes = (path: string) => new RegExp(`^${matcher}$`).test(path);
    for (const path of Object.keys(PAGES).filter((path) => path !== '/404')) {
      expect(goes(path), path).toBe(false);
      expect(goes(localHref('fr', path)), `French ${path}`).toBe(false);
    }
    for (const path of ['/admin', '/admin/leads', '/_next/a.js', '/tour/a.avif', '/sw.js']) {
      expect(goes(path), path).toBe(false);
    }
    for (const path of ['/404', '/nope', '/fr/nope', '/aboutt', '/services/a/b', '/wp-login.php']) {
      expect(goes(path), path).toBe(true);
    }
  });

  test('the spring list only shows in the cold months', () => {
    const winter = day.includes('-01-');
    expect(html['/']!.includes('id="spring-title"')).toBe(winter);
    expect(html['/contact']!.includes('Mowing, starting in spring')).toBe(winter);
    expect(html['/fr/contact']!.includes('Tonte, à partir du printemps')).toBe(winter);
  });

  test.each(french)('%s has no English left on it', (route) => {
    const text = words(html[route]!).replace(
      /The Lawn Guy Bradford|Bradford West Gwillimbury|English/g,
      '',
    );
    expect(
      text.match(
        /\b(the|and|your|you|with|lawn|yard|mowing|quote visit|before|after|what|send|text me)\b/gi,
      ),
    ).toBeNull();
  });

  test.each(french)('%s only links to French pages, apart from the language switch', (route) => {
    const links = [...html[route]!.matchAll(/<a [^>]*href="(\/[^"]*)"[^>]*>/g)].filter(
      ([tag]) => !tag.includes('data-keep-place'),
    );
    expect(links.length).toBeGreaterThan(5);
    for (const [, href] of links) expect(href).toMatch(/^\/fr(\/|#|$)/);
  });

  test.each(routes)(
    '%s marks where the visitor is and links to the same page in the other language',
    (route) => {
      const switches = [...html[route]!.matchAll(/<a [^>]*data-keep-place[^>]*>/g)].map(
        ([tag]) => tag,
      );
      const own = route.replace(/^\/fr(?=\/|$)/, '') || '/';
      const path = NOWHERE.has(own) ? '/' : own;
      expect(new Set(switches.map((tag) => tag.match(/href="([^"]*)"/)![1]))).toEqual(
        new Set([path, localHref('fr', path)]),
      );
      expect(switches.filter((tag) => tag.includes('aria-current'))).toHaveLength(2);
    },
  );
});
