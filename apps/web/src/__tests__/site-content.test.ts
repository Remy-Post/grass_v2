import { afterEach, describe, expect, test, vi } from 'vitest';
import { getTextHref, withMessage } from '../lib/contact-href.js';
import { isSpringSignUpSeason, nextSpring } from '../lib/season.js';
import {
  ContentItem,
  CONTENT_KINDS,
  LANGUAGES,
  SiteSettings,
  inFrench,
  settingsInFrench,
} from '@lawnguy/brand';
import { readPayload } from '../lib/site-content.js';
import { savedContent } from '../lib/website-data.js';
import { messages } from '../messages/index.js';

const payload = () =>
  structuredClone(savedContent) as {
    siteSettings: Record<string, unknown>;
    content: Record<
      string,
      {
        slug: string;
        enabled: boolean;
        order: number;
        data: Record<string, unknown>;
        fr: Record<string, unknown>;
      }[]
    >;
  };

afterEach(() => vi.restoreAllMocks());

describe('content from the database', () => {
  test('website.json is complete and valid in both languages', () => {
    for (const kind of CONTENT_KINDS) {
      for (const raw of payload().content[kind]!) {
        const item = ContentItem.parse({ ...raw, kind });
        expect(() => inFrench(item), `${kind}/${raw.slug}`).not.toThrow();
        if (raw.enabled) expect(raw.fr, `${kind}/${raw.slug}`).toBeDefined();
      }
    }
    const settings = SiteSettings.parse(payload().siteSettings);
    const french = settingsInFrench(settings);
    // The form pairs these by position: Remy gets the English, the visitor reads the French.
    expect(french.lawnSizes).toHaveLength(settings.lawnSizes.length);
  });

  test('shows French words, and English for a field that has none', () => {
    const edited = payload();
    delete edited.content.faqs![0]!.fr.answer;
    const [english, french] = [readPayload(edited), readPayload(edited, 'fr')];
    expect(french.faqs[0]!.data.question).toBe('Comment obtenir une soumission?');
    expect(french.faqs[0]!.data.answer).toBe(english.faqs[0]!.data.answer);
    expect(french.quoteServices[0]).toEqual({
      slug: 'mowing',
      value: 'Lawn mowing',
      label: 'Tonte de pelouse',
    });
    expect(french.settings.phoneHref).toBe(english.settings.phoneHref);
  });

  test('the quote form offers every service, also after a new name or without a French one', () => {
    const edited = payload();
    const mowing = edited.content.services!.find(({ slug }) => slug === 'mowing')!;
    mowing.data.name = 'Weekly mowing';
    delete mowing.fr.name;
    for (const lang of LANGUAGES) {
      const { services, quoteServices } = readPayload(edited, lang);
      expect(quoteServices.map(({ slug }) => slug)).toEqual(services.map(({ slug }) => slug));
      expect(quoteServices).toContainEqual({
        slug: 'mowing',
        value: 'Weekly mowing',
        label: 'Weekly mowing',
      });
    }
  });

  test('falls back to English when the French does not fit', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const edited = payload();
    edited.content.faqs![0]!.fr = { question: 5 };
    edited.content.faqs![1]!.fr = { qestion: 'Pourquoi?' };
    const [english, french] = [readPayload(edited), readPayload(edited, 'fr')];
    expect(french.faqs.slice(0, 2)).toEqual(english.faqs.slice(0, 2));
    expect(warn).toHaveBeenCalledTimes(2);
  });

  test('shows an edit, hides what is switched off, and follows the order', () => {
    const edited = payload();
    const [first, second] = edited.content.faqs!;
    first!.data.question = 'Edited in the admin panel?';
    first!.order = 999;
    second!.enabled = false;
    const { faqs } = readPayload(edited);
    expect(faqs.at(-1)!.data.question).toBe('Edited in the admin panel?');
    expect(faqs.map(({ slug }) => slug)).not.toContain(second!.slug);
  });

  test('skips one broken item and keeps the rest', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const broken = payload();
    broken.content.services![0]!.data = { name: 5 };
    expect(readPayload(broken).services).toHaveLength(readPayload(payload()).services.length - 1);
    expect(warn).toHaveBeenCalled();
  });

  test('refuses an empty database, so the saved copy is used', () => {
    expect(() => readPayload({ content: {} })).toThrow();
  });
});

describe('contact links', () => {
  const contact = { phoneHref: 'tel:+19055550100', emailHref: 'mailto:hello@example.com' };

  test('opens a text, or an email when there is no phone number', () => {
    expect(getTextHref(contact, messages.en)).toMatch(/^sms:\+19055550100\?&body=Hi%20Remy/);
    expect(getTextHref({ ...contact, phoneHref: '' }, messages.en)).toMatch(
      /^mailto:hello@example\.com\?subject=.*&body=Hi%20Remy/,
    );
  });

  test('swaps the message, also when it holds special characters', () => {
    const message = 'It\'s $& 100% "Main & 1st"?';
    const href = withMessage(getTextHref(contact, messages.en), message);
    expect(decodeURIComponent(href.split('body=')[1]!)).toBe(message);
  });
});

test('the spring list runs from November to mid-April', () => {
  const on = (day: string) => isSpringSignUpSeason(new Date(`${day}T12:00:00`));
  expect(['2026-11-01', '2026-12-22', '2027-02-10', '2027-04-15'].map(on)).toEqual([
    true,
    true,
    true,
    true,
  ]);
  expect(['2026-10-31', '2027-04-16', '2027-07-01'].map(on)).toEqual([false, false, false]);
  expect(nextSpring(new Date('2026-12-22T12:00:00'))).toBe(2027);
  expect(nextSpring(new Date('2027-02-10T12:00:00'))).toBe(2027);
});
