import { describe, expect, test } from 'vitest';
import { renderToString } from 'react-dom/server';
import { createElement } from 'react';
import { BeforeAfter } from '../components/shared/BeforeAfter.js';
import {
  FOOTER_DOT_GRID_COLUMNS,
  FOOTER_DOT_GRID_ROWS,
  FooterDotGrid,
} from '../components/shared/FooterDotGrid.js';

describe('client components render on the server', () => {
  test('FooterDotGrid renders the desktop dot grid', () => {
    const html = renderToString(createElement(FooterDotGrid));
    expect(html.match(/class="footer-dot"/g)).toHaveLength(FOOTER_DOT_GRID_COLUMNS.desktop * FOOTER_DOT_GRID_ROWS);
  });

  test('BeforeAfter shows both pictures and a slider that has a name', () => {
    const html = renderToString(
      createElement(BeforeAfter, {
        alt: 'A lawn before and after',
        beforeSrc: '/tour/mow-before-1600.webp',
        afterSrc: '/tour/mow-after-1600.webp',
        beforeLabel: 'Rough',
        afterLabel: 'Clean',
      }),
    );
    for (const text of ['Rough', 'Clean', 'A lawn before and after', 'mow-before', 'mow-after']) {
      expect(html).toContain(text);
    }
    expect(html).toMatch(/type="range"[^>]*aria-label="Compare before and after"/);
  });
});
