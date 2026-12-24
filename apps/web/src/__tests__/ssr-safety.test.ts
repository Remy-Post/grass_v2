import { describe, expect, test } from 'vitest';
import { renderToString } from 'react-dom/server';
import { createElement } from 'react';
import { BeforeAfter } from '../components/shared/BeforeAfter.js';

describe('client components render on the server', () => {
  test('BeforeAfter shows both pictures and a slider that has a name', () => {
    const html = renderToString(
      createElement(BeforeAfter, {
        alt: 'A lawn before and after',
        beforeSrc: '/tour/mow-before-1600.webp',
        afterSrc: '/tour/mow-after-1600.webp',
        beforeLabel: 'Rough',
        afterLabel: 'Clean',
        sliderLabel: 'Compare them',
      }),
    );
    for (const text of ['Rough', 'Clean', 'A lawn before and after', 'mow-before', 'mow-after']) {
      expect(html).toContain(text);
    }
    expect(html).toMatch(/type="range"[^>]*aria-label="Compare them"/);
  });
});
