import { describe, expect, test } from 'bun:test';
import { canActivateSection } from './navigation';

const passedOnly = (...indexes: readonly number[]): ((index: number) => boolean) =>
  (index) => indexes.includes(index);

describe('canActivateSection', () => {
  test('moving back or staying is always allowed', () => {
    expect(canActivateSection(3, 1, passedOnly())).toBe(true);
    expect(canActivateSection(2, 2, passedOnly())).toBe(true);
  });
  test('moving forward one section needs the current checkpoint', () => {
    expect(canActivateSection(0, 1, passedOnly())).toBe(false);
    expect(canActivateSection(0, 1, passedOnly(0))).toBe(true);
  });
  test('a forward jump cannot skip an unpassed checkpoint', () => {
    expect(canActivateSection(0, 3, passedOnly(0, 2))).toBe(false);
    expect(canActivateSection(0, 3, passedOnly(0, 1, 2))).toBe(true);
  });
});
