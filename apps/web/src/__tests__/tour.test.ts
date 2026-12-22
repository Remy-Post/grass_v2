import { describe, expect, test, vi } from 'vitest';
import { STOPS, TIMELINE_END, viewAt, type Shape } from '../components/tour/path.js';
import { timelineAt } from '../components/tour/TourStage.js';
import { pickTourMode } from '../components/tour/mode.js';

describe('tour timeline', () => {
  // Three stops of 300 px with 100 px of travel in between
  const spans = [0, 400, 800].map((start) => ({ start, end: start + 300 }));

  test.each([
    [-50, 0],
    [0, 0],
    [150, 0.5],
    [300, 1],
    [350, 1.5],
    [400, 2],
    [1100, 5],
    [9999, 5],
  ])('scrolling to %i px is timeline position %f', (y, timeline) => {
    expect(timelineAt(y, spans)).toBeCloseTo(timeline);
  });

  test.each<Shape>(['wide', 'tall'])('the %s camera never jumps, except during the last dissolve', (shape) => {
    const aspect = shape === 'wide' ? 16 / 9 : 0.46;
    const step = 0.01;
    let before = viewAt(0, shape, aspect).layers[0]!.pose.pos;
    for (let t = step; t <= 2 * STOPS.length - 3; t += step) {
      const { pos } = viewAt(t, shape, aspect).layers[0]!.pose;
      expect(pos.every(Number.isFinite)).toBe(true);
      expect(Math.hypot(...pos.map((n, i) => n - before[i]!)), `at ${t}`).toBeLessThan(0.6);
      before = pos;
    }
    expect(viewAt(TIMELINE_END, shape, aspect).layers[0]!.pose.pos.every(Number.isFinite)).toBe(true);
  });
});

describe('moving tour or still pictures', () => {
  const pick = (over: { reduced?: boolean; navigator?: object; window?: object; height?: number } = {}) => {
    const root = { dataset: {} as Record<string, string> };
    const features = { WebGL2RenderingContext: 1, DecompressionStream: 1, createImageBitmap: 1 };
    vi.stubGlobal('window', over.window ?? features);
    vi.stubGlobal('navigator', over.navigator ?? {});
    vi.stubGlobal('document', { documentElement: root });
    vi.stubGlobal('matchMedia', () => ({ matches: over.reduced ?? false }));
    vi.stubGlobal('innerHeight', over.height ?? 800);
    pickTourMode();
    vi.unstubAllGlobals();
    return root.dataset.tour ?? 'still';
  };

  test('moves on a normal phone or computer', () => {
    expect(pick()).toBe('live');
    expect(pick({ navigator: { connection: { effectiveType: '3g' }, deviceMemory: 4 } })).toBe('live');
  });

  test('stays still for people and devices that need it', () => {
    expect(pick({ reduced: true })).toBe('still');
    expect(pick({ navigator: { connection: { saveData: true } } })).toBe('still');
    expect(pick({ navigator: { connection: { effectiveType: 'slow-2g' } } })).toBe('still');
    expect(pick({ navigator: { deviceMemory: 2 } })).toBe('still');
    expect(pick({ window: {} })).toBe('still');
    expect(pick({ height: 360 })).toBe('still');
  });
});
