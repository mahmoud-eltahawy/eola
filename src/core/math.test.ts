import { describe, expect, test } from 'bun:test';
import { applyMat, applyMat3, cross3, det, det3, dot, IDENTITY, IDENTITY3, mixMat3, morphKeys, mulMat, progress, rotZ, type Mat2 } from './math';

const KEYS: readonly Mat2[] = [[1, 0, 0, 1], [2, 0, 0, 2], [3, 0, 0, 3], [4, 0, 0, 4]];

describe('morphKeys', () => {
  test('is safe for negative, huge and boundary times (regression: keys[-1])', () => {
    for (const t of [-5, -0.001, 0, 4.2, 9.5, 100]) {
      const m = morphKeys(KEYS, t);
      expect(m).toHaveLength(4);
      expect(m.every(Number.isFinite)).toBe(true);
    }
    expect(morphKeys(KEYS, -0.001)).toEqual([1, 0, 0, 1]);
    expect(morphKeys(KEYS, 100)).toEqual([4, 0, 0, 4]);
  });
  test('works with a single key', () => {
    expect(morphKeys([[5, 0, 0, 5]], 3)).toEqual([5, 0, 0, 5]);
  });
});

test('det and progress', () => {
  expect(det([3, 0, 0, 2])).toBe(6);
  expect(det([0, 1, 1, 0])).toBe(-1);
  expect(progress(5, 0, 10)).toBe(0.5);
  expect(progress(-1, 0, 10)).toBe(0);
});

test('mulMat applies the right matrix first', () => {
  const shear: Mat2 = [1, 1, 0, 1];
  expect(mulMat(IDENTITY, shear)).toEqual(shear);
  const twice = mulMat(shear, shear);
  expect(applyMat(twice, 1, 0)).toEqual(applyMat(shear, ...applyMat(shear, 1, 0)));
  expect(det(mulMat(shear, [2, 0, 0, 2]))).toBe(4);
});

test('dot and cross3', () => {
  expect(dot([1, 2, 3], [4, 5, 6])).toBe(32);
  expect(cross3([1, 0, 0], [0, 1, 0])).toEqual([0, 0, 1]);
  expect(cross3([0, 1, 0], [1, 0, 0])).toEqual([0, 0, -1]);
  const c = cross3([2, 1, 0], [0, 3, 1]);
  expect(dot(c, [2, 1, 0])).toBe(0);
  expect(dot(c, [0, 3, 1])).toBe(0);
});

test('3×3 determinant, application and rotation', () => {
  expect(det3(IDENTITY3)).toBe(1);
  expect(det3([2, 0, 0, 0, 3, 0, 0, 0, 4])).toBe(24);
  expect(det3([1, 2, 3, 2, 4, 6, 0, 0, 1])).toBe(0); // dependent rows
  expect(det3(rotZ(0.7))).toBeCloseTo(1, 6);
  expect(applyMat3(rotZ(Math.PI / 2), 1, 0, 0)[0]).toBeCloseTo(0, 6);
  expect(applyMat3(rotZ(Math.PI / 2), 1, 0, 0)[1]).toBeCloseTo(1, 6);
  expect(mixMat3(IDENTITY3, rotZ(1), 0)).toEqual(IDENTITY3);
});
