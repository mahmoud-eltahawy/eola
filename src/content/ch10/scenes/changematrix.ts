import { COL, css } from '~/core/colors';
import { easeInOutCubic, progress, type Mat2 } from '~/core/math';
import { addLabel, drawTransformedGrid } from '~/engine/draw';
import { defineScene } from '~/engine/scene';

const I: Mat2 = [1, 0, 0, 1];
const P: Mat2 = [2, -1, 1, 1];
const mix = (from: Mat2, to: Mat2, k: number): Mat2 => [
  from[0] + (to[0] - from[0]) * k,
  from[1] + (to[1] - from[1]) * k,
  from[2] + (to[2] - from[2]) * k,
  from[3] + (to[3] - from[3]) * k,
];

/** P is the translator between the standard language and the {v, w} language. */
export default defineScene({
  id: 'ch10/changematrix', title: 'مصفوفة الترجمة · The translator', duration: 10, camera: '2d',
  draw(g, { t }) {
    const forward = easeInOutCubic(progress(t, 0.5, 3));
    const backward = easeInOutCubic(progress(t, 5.5, 3));
    const m = backward > 0 ? mix(P, I, backward) : mix(I, P, forward);
    drawTransformedGrid(g, m, 8);
    addLabel(g, backward > 0 ? 'P⁻¹' : 'P', [-6.5, 6.5], css(COL.accent), { fontSize: 56, scale: [1.6, 0.5] });
    addLabel(g, `det = ${(P[0] * P[3] - P[1] * P[2]).toFixed(1)}`, [3.8, 6.5], css(COL.muted), { fontSize: 34, scale: [2.2, 0.55] });
  },
});
