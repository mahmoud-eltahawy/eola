import { COL, css } from '~/core/colors';
import { det, easeInOutCubic, progress, type Mat2 } from '~/core/math';
import { addLabel, drawTransformedGrid } from '~/engine/draw';
import { defineScene } from '~/engine/scene';

const I: Mat2 = [1, 0, 0, 1];
const M: Mat2 = [1, 0.6, 0.6, 1.4];
const mix = (from: Mat2, to: Mat2, k: number): Mat2 => [
  from[0] + (to[0] - from[0]) * k,
  from[1] + (to[1] - from[1]) * k,
  from[2] + (to[2] - from[2]) * k,
  from[3] + (to[3] - from[3]) * k,
];

/** The inverse is the undo of the motion: applying it after M returns the grid to rest. */
export default defineScene({
  id: 'ch04/inverse', title: 'المعكوس كفكّ الحركة · Undo a transform', duration: 10, camera: '2d',
  draw(g, { t }) {
    const forward = easeInOutCubic(progress(t, 0.5, 3));
    const backward = easeInOutCubic(progress(t, 5.5, 3));
    const m = backward > 0 ? mix(M, I, backward) : mix(I, M, forward);
    drawTransformedGrid(g, m);
    const label = backward > 0 ? 'M⁻¹ M' : 'M';
    addLabel(g, label, [-5.5, 6.5], css(COL.accent), { fontSize: 56, scale: [2, 0.5] });
    addLabel(g, `det = ${det(m).toFixed(2)}`, [3.6, 6.5], css(COL.muted), { fontSize: 38, scale: [2.4, 0.6] });
  },
});
