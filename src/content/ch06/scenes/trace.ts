import { COL, css } from '~/core/colors';
import { det, morphKeys, type Mat2 } from '~/core/math';
import { addLabel, drawTransformedGrid } from '~/engine/draw';
import { defineScene } from '~/engine/scene';

const KEYS: readonly Mat2[] = [[2, 0, 0, 3], [2, 1, 1, 2], [1, 1, 0, 1], [0, 1, 1, 0]];

/** λ₁ + λ₂ = trace and λ₁λ₂ = determinant: two numbers summarize the eigenvalues. */
export default defineScene({
  id: 'ch06/trace', title: 'الأثر والمحدد · Trace and determinant', duration: 12, camera: '2d',
  draw(g, { t }) {
    const m = morphKeys(KEYS, t);
    drawTransformedGrid(g, m, 8);
    const tr = m[0] + m[3];
    const determinant = det(m);
    const disc = tr * tr - 4 * determinant;
    const lambdas = disc < 0
      ? 'complex'
      : `${((tr - Math.sqrt(disc)) / 2).toFixed(1)}, ${((tr + Math.sqrt(disc)) / 2).toFixed(1)}`;
    addLabel(g, `tr = ${tr.toFixed(1)}`, [-6.6, 6.4], css(COL.text), { fontSize: 38, scale: [2.6, 0.7] });
    addLabel(g, `det = ${determinant.toFixed(1)}`, [-6.6, 5.5], css(COL.muted), { fontSize: 38, scale: [2.6, 0.7] });
    addLabel(g, `λ = ${lambdas}`, [2.6, 6.4], css(COL.accent), { fontSize: 42, scale: [3, 0.7] });
    addLabel(g, 'λ₁+λ₂ = tr', [2.6, 5.5], css(COL.muted), { fontSize: 32, scale: [2.6, 0.6] });
  },
});
