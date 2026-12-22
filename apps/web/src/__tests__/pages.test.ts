import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest';
import { disallowedPhrases } from '../lib/brand-data.js';

const { at } = vi.hoisted(() => ({ at: { route: '/' } }));
vi.mock('next/navigation', () => ({ usePathname: () => at.route }));
vi.mock('../styles/tour.css', () => ({}));

import PublicLayout from '../app/(public)/layout.js';
import HomePage from '../app/(public)/page.js';
import ServicesPage from '../app/(public)/services/page.js';
import AboutPage from '../app/(public)/about/page.js';
import ContactPage from '../app/(public)/contact/page.js';
import QuoteVisitPage from '../app/(public)/quote-visit/page.js';
import PrivacyPage from '../app/(public)/privacy/page.js';
import PartnerPage from '../app/(public)/partner/page.js';

const PAGES: Record<string, () => ReactNode | Promise<ReactNode>> = {
  '/': HomePage,
  '/services': ServicesPage,
  '/about': AboutPage,
  '/contact': ContactPage,
  '/quote-visit': QuoteVisitPage,
  '/privacy': PrivacyPage,
  '/partner': PartnerPage,
};
const PUBLIC_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../public');
const html: Record<string, string> = {};

/** The words a visitor or a screen reader gets, with styles, scripts and tags taken out. */
function words(page: string): string {
  const spoken = [...page.matchAll(/\s(?:alt|aria-label|placeholder)="([^"]*)"/g)].map(([, text]) => text);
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
    for (const [route, page] of Object.entries(PAGES)) {
      at.route = route;
      html[route] = renderToStaticMarkup(await PublicLayout({ children: await page() }));
    }
  });
  afterAll(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const routes = Object.keys(PAGES);

  test.each(routes)('%s has one main heading and unique ids', (route) => {
    expect(html[route]!.match(/<h1[\s>]/g)).toHaveLength(1);
    const ids = [...html[route]!.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  test.each(routes)('%s claims nothing that is not true', (route) => {
    const text = words(html[route]!).toLowerCase();
    for (const phrase of disallowedPhrases) expect(text).not.toContain(phrase.toLowerCase());
    expect(text).not.toMatch(/insur|testimonial|reviews?\b|\bstars?\b|licen[cs]ed|certified|guarantee/);
    expect(text).not.toMatch(/\bgrubs?\b|\bpests?\b|pesticide|herbicide|weed (control|treatment|spray)|weed-free/);
    expect(text).not.toMatch(/\$\s?\d/);
    expect(text).not.toMatch(/undefined|\[object|lorem/);
  });

  test.each(routes)('%s links only to places that exist', (route) => {
    for (const [, href] of html[route]!.matchAll(/<a [^>]*href="([^"]*)"/g)) {
      if (/^(https:|sms:|tel:|mailto:)/.test(href!)) continue;
      const [target, id] = href!.split('#');
      const page = html[target || route];
      expect(page, href).toBeDefined();
      if (id) expect(page, href).toContain(`id="${id}"`);
    }
  });

  test.each(routes)('%s uses only pictures that exist', (route) => {
    const decoded = html[route]!.replace(/%2F/g, '/');
    const files = new Set([...decoded.matchAll(/\/(?:tour|images)\/[\w.-]+\.(?:webp|avif|jpg|png)/g)].map(([file]) => file));
    for (const file of files) expect(existsSync(path.join(PUBLIC_DIR, file)), file).toBe(true);
  });

  test('pages with example pictures say so', () => {
    for (const route of ['/', '/services', '/about']) expect(words(html[route]!)).toMatch(/example/i);
  });

  test('the spring list only shows in the cold months', () => {
    const winter = day.includes('-01-');
    expect(html['/']!.includes('id="spring-title"')).toBe(winter);
    expect(html['/contact']!.includes('Mowing, starting in spring')).toBe(winter);
  });
});
