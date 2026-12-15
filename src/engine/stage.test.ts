import { describe, expect, test } from 'bun:test';
import { adaptPixelRatio } from './stage';
import { viewHalfExtents } from './view';

describe('viewHalfExtents', () => {
  test('the ±8 authoring box is visible on every aspect ratio', () => {
    for (const aspect of [0.3, 0.62, 1, 1.6, 3]) {
      const { halfW, halfH } = viewHalfExtents(aspect);
      expect(halfW).toBeGreaterThanOrEqual(8);
      expect(halfH).toBeGreaterThanOrEqual(8);
      expect(halfW / halfH).toBeCloseTo(aspect, 6);
    }
  });
  test('degenerate aspect falls back to the square box', () => {
    expect(viewHalfExtents(0)).toEqual({ halfW: 8, halfH: 8 });
  });
});

describe('adaptPixelRatio', () => {
  test('steps down under sustained slow frames, never below 1', () => {
    expect(adaptPixelRatio(2, 30, 2)).toBe(1.75);
    expect(adaptPixelRatio(1.25, 30, 2)).toBe(1);
    expect(adaptPixelRatio(1, 30, 2)).toBe(1);
  });
  test('steps up when there is headroom, never above the device cap', () => {
    expect(adaptPixelRatio(1, 8, 2)).toBe(1.25);
    expect(adaptPixelRatio(1.75, 8, 2)).toBe(2);
    expect(adaptPixelRatio(2, 8, 2)).toBe(2);
    expect(adaptPixelRatio(1, 8, 1)).toBe(1);
  });
  test('keeps the current ratio in the dead zone (no oscillation)', () => {
    for (const ms of [12, 16.7, 20, 24]) expect(adaptPixelRatio(1.5, ms, 2)).toBe(1.5);
  });
});
