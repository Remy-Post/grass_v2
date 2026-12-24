import { describe, expect, test } from 'vitest';
import { crossingSeconds, grow, mowAll, plant } from '../components/mown/grass.js';

const SIZE = 100;

describe('the grass at the bottom of the page', () => {
  test('covers the whole width and stands taller than the lettering', () => {
    const blades = plant(1000, SIZE);
    expect(Math.min(...blades.map(({ x }) => x))).toBeLessThan(0);
    expect(Math.max(...blades.map(({ x }) => x))).toBeGreaterThan(1000);
    expect(Math.min(...blades.map(({ tall }) => tall))).toBeGreaterThanOrEqual(SIZE * 0.84);
  });

  test('stays light enough to draw on a phone', () => {
    expect(plant(390, 60).length).toBeLessThan(700);
    expect(plant(2560, 216).length).toBeLessThan(2500);
  });

  test('is cut once, where the mower has been, and settles', () => {
    const blades = plant(1000, SIZE);
    let cuts = 0;
    for (let i = 0; i < 300; i++) {
      for (const blade of blades) if (grow(blade, 1 / 60, SIZE, { mower: 500, time: 0 })) cuts++;
    }
    const cut = blades.filter((blade) => blade.cut);
    expect(cuts).toBe(cut.length);
    expect(cut.every(({ x, length, short }) => x <= 500 && Math.abs(length - short) < 0.5)).toBe(
      true,
    );
    expect(blades.filter((blade) => !blade.cut).every(({ length, tall }) => length === tall)).toBe(
      true,
    );
    expect(blades.every(({ speed }) => Math.abs(speed) < 0.01)).toBe(true);
  });

  test('bends away from a gust without breaking', () => {
    const blades = plant(200, SIZE);
    for (let i = 0; i < 60; i++) {
      for (const blade of blades)
        grow(blade, 1 / 60, SIZE, {
          mower: null,
          time: i / 60,
          gust: { x: 100, push: 6, reach: 70 },
        });
    }
    expect(blades.every(({ bend }) => Number.isFinite(bend) && Math.abs(bend) <= 1.2)).toBe(true);
  });

  test('is already cut for people who asked for less motion', () => {
    const blades = plant(200, SIZE);
    mowAll(blades);
    expect(blades.every(({ length, short }) => length === short)).toBe(true);
  });

  test('never takes long to mow', () => {
    for (const width of [320, 390, 1440, 3840]) {
      expect(crossingSeconds(width)).toBeGreaterThanOrEqual(2.8);
      expect(crossingSeconds(width)).toBeLessThanOrEqual(4.4);
    }
  });
});
