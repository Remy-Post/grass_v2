import { describe, expect, test } from 'vitest';
import { fill, localHref } from '../lib/i18n.js';
import { messages } from '../messages/index.js';

test('French addresses start with /fr, and links that leave the page system do not change', () => {
  expect(
    ['/', '/#quote', '/services#mowing', '#quote', 'sms:+1', 'https://a.ca/'].map((href) =>
      localHref('fr', href),
    ),
  ).toEqual(['/fr', '/fr#quote', '/fr/services#mowing', '#quote', 'sms:+1', 'https://a.ca/']);
  expect(localHref('en', '/services')).toBe('/services');
});

test('fills in a sentence and leaves an unknown blank alone', () => {
  expect(fill('Hi {name}, {other}', { name: '$& Jane' })).toBe('Hi $& Jane, {other}');
});

describe('the two languages match', () => {
  const flat = (value: unknown, path = ''): [string, string][] =>
    typeof value === 'object' && value
      ? Object.entries(value).flatMap(([key, inner]) => flat(inner, `${path}.${key}`))
      : [[path, String(value)]];
  const [english, french] = [flat(messages.en), flat(messages.fr)];

  test('with the same sentences', () => {
    expect(french.map(([path]) => path)).toEqual(english.map(([path]) => path));
  });

  test('and the same blanks to fill in', () => {
    const blanks = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
    english.forEach(([path, text], i) => expect(blanks(french[i]![1]), path).toEqual(blanks(text)));
  });

  test('without a space before ? or !, as in Canadian French', () => {
    for (const [path, text] of french) expect(text, path).not.toMatch(/\s[?!]|'/);
  });
});
