import { afterEach, describe, expect, test, vi } from 'vitest';
import { getTextHref, withMessage } from '../lib/contact-href.js';
import { isSpringSignUpSeason, nextSpring } from '../lib/season.js';
import { readPayload, websiteContent } from '../lib/site-content.js';
import website from '../../../../website.json';

const payload = () =>
  structuredClone({ siteSettings: website.siteSettings, content: website.contentCollections }) as Parameters<
    typeof readPayload
  >[0] & { content: Record<string, { slug: string; enabled: boolean; order: number; data: Record<string, unknown> }[]> };

afterEach(() => vi.restoreAllMocks());

describe('content from the database', () => {
  test('gives the same pages as website.json when nothing was edited', () => {
    expect(readPayload(payload())).toEqual(websiteContent);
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
    expect(readPayload(broken).services).toHaveLength(websiteContent.services.length - 1);
    expect(warn).toHaveBeenCalled();
  });

  test('refuses an empty database, so the saved copy is used', () => {
    expect(() => readPayload({ content: {} })).toThrow();
  });
});

describe('contact links', () => {
  const contact = { phoneHref: 'tel:+19055550100', emailHref: 'mailto:hello@example.com' };

  test('opens a text, or an email when there is no phone number', () => {
    expect(getTextHref(contact)).toMatch(/^sms:\+19055550100\?&body=Hi%20Remy/);
    expect(getTextHref({ ...contact, phoneHref: '' })).toMatch(/^mailto:hello@example\.com\?subject=.*&body=Hi%20Remy/);
  });

  test('swaps the message, also when it holds special characters', () => {
    const message = "It's $& 100% \"Main & 1st\"?";
    const href = withMessage(getTextHref(contact), message);
    expect(decodeURIComponent(href.split('body=')[1]!)).toBe(message);
  });
});

test('the spring list runs from November to mid-April', () => {
  const on = (day: string) => isSpringSignUpSeason(new Date(`${day}T12:00:00`));
  expect(['2026-11-01', '2026-12-22', '2027-02-10', '2027-04-15'].map(on)).toEqual([true, true, true, true]);
  expect(['2026-10-31', '2027-04-16', '2027-07-01'].map(on)).toEqual([false, false, false]);
  expect(nextSpring(new Date('2026-12-22T12:00:00'))).toBe(2027);
  expect(nextSpring(new Date('2027-02-10T12:00:00'))).toBe(2027);
});
