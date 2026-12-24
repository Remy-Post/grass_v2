import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { LANGUAGES } from '@lawnguy/brand';
import { Photo } from '../components/shared/Photo.js';
import { getSite } from '../lib/site-content.js';
import { messages } from '../messages/index.js';

const PUBLIC = new URL('../../public', import.meta.url).pathname;

const filesOf = (src: string) => {
  const html = renderToStaticMarkup(createElement(Photo, { src, alt: '', sizes: '100vw' }));
  return [...new Set(html.match(/\/[\w/-]+\.(?:avif|webp)/g))];
};

describe('photos', () => {
  test('every photo in the content exists in every size the page offers', async () => {
    const site = await getSite('en');
    const words = LANGUAGES.flatMap((lang) => messages[lang].signposts.list);
    const photos = new Set([
      ...site.services.flatMap(({ data }) => [data.beforeImageSrc, data.afterImageSrc]),
      ...site.transformations.flatMap(({ data }) => [data.beforeImageSrc, data.afterImageSrc]),
      ...words.map(({ photo }) => photo),
      ...['mow-after', 'arrive-after', 'home-after'].map((name) => `/tour/${name}-1600.webp`),
    ]);
    for (const src of photos) {
      if (!src) continue;
      expect(filesOf(src).length, src).toBeGreaterThan(1);
      for (const file of filesOf(src)) expect(existsSync(PUBLIC + file), file).toBe(true);
    }
  });

  test('every picture named in the code exists', () => {
    const src = new URL('..', import.meta.url).pathname;
    const code = readdirSync(src, { recursive: true, encoding: 'utf8' })
      .filter((file) => /^(app|components|lib|messages)\/.*\.tsx?$/.test(file))
      .map((file) => readFileSync(src + file, 'utf8'))
      .join('\n');
    const named = new Set(code.match(/\/(?:images|tour)\/[\w-]+\.(?:webp|avif|jpg|png)/g));
    expect(named.size).toBeGreaterThan(5);
    for (const file of named) expect(existsSync(PUBLIC + file), file).toBe(true);
  });

  test('a picture from the admin panel is shown as it is', () => {
    expect(filesOf('/uploads/yard.webp')).toEqual(['/uploads/yard.webp']);
  });
});
