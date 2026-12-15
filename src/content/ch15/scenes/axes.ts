import type { Mat2 } from '~/core/math';

export interface PrincipalAxes { readonly angle: number; readonly s1: number; readonly s2: number }

/**
 * Principal axes of the cloud M·(unit circle): eigenvectors of M·Mᵀ.
 * The eigenvalue formula for a symmetric 2×2 matrix gives angle and axis lengths (= singular values).
 */
export const principalAxes = (m: Mat2): PrincipalAxes => {
  const p = m[0] * m[0] + m[1] * m[1];
  const q = m[0] * m[2] + m[1] * m[3];
  const r = m[2] * m[2] + m[3] * m[3];
  const mid = (p + r) / 2;
  const rad = Math.hypot((p - r) / 2, q);
  return {
    angle: 0.5 * Math.atan2(2 * q, p - r),
    s1: Math.sqrt(Math.max(mid + rad, 0)),
    s2: Math.sqrt(Math.max(mid - rad, 0)),
  };
};
