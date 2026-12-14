import { describe, expect, test } from 'bun:test';
import { MAX_BAND, rubberBandOffset } from './scrollLock';

describe('rubberBandOffset', () => {
  test('no attempt, no shift', () => {
    expect(rubberBandOffset(0)).toBe(0);
  });
  test('content follows the intent: scrolling down moves it up and vice versa', () => {
    expect(rubberBandOffset(120)).toBeLessThan(0);
    expect(rubberBandOffset(-120)).toBeGreaterThan(0);
    expect(rubberBandOffset(120)).toBe(-rubberBandOffset(-120));
  });
  test('damped and capped at MAX_BAND', () => {
    const small = Math.abs(rubberBandOffset(60));
    const big = Math.abs(rubberBandOffset(240));
    expect(small).toBeLessThan(big);
    expect(big).toBeLessThan(MAX_BAND);
    expect(Math.abs(rubberBandOffset(1e9))).toBeLessThanOrEqual(MAX_BAND);
  });
});
