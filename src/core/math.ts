export const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
/** Progress of `t` through the window [start, start + dur], clamped to 0..1. */
export const progress = (t: number, start: number, dur: number): number => clamp((t - start) / dur, 0, 1);
export const easeOutCubic = (t: number): number => 1 - (1 - t) ** 3;
export const easeInOutCubic = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** 2×2 matrix [a, b, c, d] = [[a, b], [c, d]]; î ↦ (a, c), ĵ ↦ (b, d). */
export type Mat2 = readonly [a: number, b: number, c: number, d: number];
export type Vec3 = readonly [x: number, y: number, z: number];
/** Dot product (works for any equal-length pair, including tuples with an optional third entry). */
export const dot = (a: readonly (number | undefined)[], b: readonly (number | undefined)[]): number => {
  let sum = 0;
  for (const [i, v] of a.entries()) sum += (v ?? 0) * (b[i] ?? 0);
  return sum;
};
/** 3D cross product (right-handed): u × v is perpendicular to both. */
export const cross3 = (u: Vec3, v: Vec3): Vec3 => [
  u[1] * v[2] - u[2] * v[1],
  u[2] * v[0] - u[0] * v[2],
  u[0] * v[1] - u[1] * v[0],
];

/** 3×3 matrix in row-major order: [a, b, c, d, e, f, g, h, i] = [[a,b,c],[d,e,f],[g,h,i]]. */
export type Mat3 = readonly [
  a: number, b: number, c: number,
  d: number, e: number, f: number,
  g: number, h: number, i: number,
];
export const IDENTITY3: Mat3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
/** Apply a 3×3 matrix to a 3D point. */
export const applyMat3 = (m: Mat3, x: number, y: number, z: number): Vec3 => [
  m[0] * x + m[1] * y + m[2] * z,
  m[3] * x + m[4] * y + m[5] * z,
  m[6] * x + m[7] * y + m[8] * z,
];
/** 3×3 determinant = signed volume scale factor. */
export const det3 = (m: Mat3): number =>
  m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]);
/** Rotation around the z axis (radians). */
export const rotZ = (angle: number): Mat3 => [
  Math.cos(angle), -Math.sin(angle), 0,
  Math.sin(angle), Math.cos(angle), 0,
  0, 0, 1,
];
/** Blend two 3×3 matrices. */
export const mixMat3 = (from: Mat3, to: Mat3, k: number): Mat3 => [
  from[0] + (to[0] - from[0]) * k,
  from[1] + (to[1] - from[1]) * k,
  from[2] + (to[2] - from[2]) * k,
  from[3] + (to[3] - from[3]) * k,
  from[4] + (to[4] - from[4]) * k,
  from[5] + (to[5] - from[5]) * k,
  from[6] + (to[6] - from[6]) * k,
  from[7] + (to[7] - from[7]) * k,
  from[8] + (to[8] - from[8]) * k,
];
export const IDENTITY: Mat2 = [1, 0, 0, 1];
export const det = (m: Mat2): number => m[0] * m[3] - m[1] * m[2];
export const applyMat = (m: Mat2, x: number, y: number): readonly [number, number] => [m[0] * x + m[1] * y, m[2] * x + m[3] * y];
/** Matrix product `m·n` (apply `n` first, then `m`). */
export const mulMat = (m: Mat2, n: Mat2): Mat2 => [
  m[0] * n[0] + m[1] * n[2],
  m[0] * n[1] + m[1] * n[3],
  m[2] * n[0] + m[3] * n[2],
  m[2] * n[1] + m[3] * n[3],
];
/** Linear blend of two matrices (`k = 0` gives `from`, `k = 1` gives `to`). */
export const mixMat = (from: Mat2, to: Mat2, k: number): Mat2 => [
  from[0] + (to[0] - from[0]) * k,
  from[1] + (to[1] - from[1]) * k,
  from[2] + (to[2] - from[2]) * k,
  from[3] + (to[3] - from[3]) * k,
];

/** Morph through `keys`: `move` seconds of easing then a hold, `step` seconds per key. Safe for any `t`. */
export function morphKeys(keys: readonly Mat2[], t: number, step = 3, move = 2): Mat2 {
  const i = clamp(Math.floor(t / step), 0, Math.max(keys.length - 2, 0));
  const from = keys[i] ?? IDENTITY;
  const to = keys[i + 1] ?? from;
  const k = easeInOutCubic(progress(t - i * step, 0, move));
  return [lerp(from[0], to[0], k), lerp(from[1], to[1], k), lerp(from[2], to[2], k), lerp(from[3], to[3], k)];
}
