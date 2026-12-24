import { describe, expect, test } from 'vitest';
import { LANGUAGES } from '@lawnguy/brand';
import { disallowedPhrases } from '../lib/brand-data.js';
import { readPayload } from '../lib/site-content.js';
import { pageCopy, savedContent, seoCopy } from '../lib/website-data.js';
import { messages } from '../messages/index.js';

describe('Compliance lock: disallowed launch wording', () => {
  test('brand.json declares the list of disallowed phrases', () => {
    expect(disallowedPhrases.length).toBeGreaterThan(0);
  });

  // Hidden items are filtered out by readPayload, so only words a visitor can read are checked.
  const everything = LANGUAGES.map((lang) =>
    JSON.stringify([
      readPayload(savedContent, lang),
      pageCopy[lang],
      seoCopy[lang],
      messages[lang],
    ]),
  )
    .join('\n')
    .toLowerCase();

  test.each([...disallowedPhrases])('public words do not contain "%s"', (phrase) => {
    expect(everything).not.toContain(phrase.toLowerCase());
  });
});
