import { COL, css } from '~/core/colors';
import { applyMat, det, type Mat2 } from '~/core/math';
import { addLabel, drawTransformedGrid, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const PROBES: readonly Pt[] = Array.from({ length: 8 }, (_, i): Pt => {
  const angle = (i * Math.PI) / 8;
  return [1.8 * Math.cos(angle), 1.8 * Math.sin(angle)];
});

/** Hunt for the directions the matrix leaves on their line: those are the eigenvectors. */
export default defineScene({
  id: 'ch06/eigenplay', title: 'اصطد الاتجاه الثابت · Hunt the eigenvector', duration: 10, camera: '2d',
  controls: [control('a', 'a', 2), control('b', 'b', 1), control('c', 'c', 1), control('d', 'd', 2)],
  draw(g, { params: { a, b, c, d } }) {
    const m: Mat2 = [a, b, c, d];
    drawTransformedGrid(g, m, 8);
    for (const p of PROBES) {
      const mp: Pt = applyMat(m, p[0], p[1]);
      const cross = p[0] * mp[1] - p[1] * mp[0];
      const stays = Math.abs(cross) < 0.15;
      drawVector3(g, [0, 0], p, COL.muted, { alpha: 0.4, headLength: 0.15 });
      drawVector3(g, [0, 0], mp, stays ? COL.accent : COL.v, { headLength: 0.2, alpha: stays ? 1 : 0.6 });
    }
    const tr = a + d;
    const determinant = det(m);
    const disc = tr * tr - 4 * determinant;
    const lambdas = disc < 0
      ? 'complex'
      : `${((tr - Math.sqrt(disc)) / 2).toFixed(1)}, ${((tr + Math.sqrt(disc)) / 2).toFixed(1)}`;
    addLabel(g, `λ = ${lambdas}`, [-6.8, 6.4], css(COL.accent), { fontSize: 40, scale: [3, 0.7] });
    addLabel(g, `tr = ${tr.toFixed(1)}   det = ${determinant.toFixed(1)}`, [-6.8, 5.4], css(COL.muted), { fontSize: 34, scale: [3.4, 0.7] });
  },
});
