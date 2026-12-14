import { describe, expect, test } from 'bun:test';
import { viewHalfExtents } from './stage';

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
