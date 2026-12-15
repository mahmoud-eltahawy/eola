import { COL, css } from '~/core/colors';
import { easeInOutCubic, mixMat, mulMat, progress, type Mat2 } from '~/core/math';
import { addLabel, drawTransformedGrid, drawPolyline } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const I: Mat2 = [1, 0, 0, 1];
const A: Mat2 = [0, -1, 1, 0];  // rotate 90°
const B: Mat2 = [1, 1, 0, 1];   // shear
const BA = mulMat(B, A);
const SQUARE: readonly Pt[] = [[0, 0], [1.6, 0], [1.6, 1.6], [0, 1.6], [0, 0]];
const apply = (m: Mat2, p: Pt): Pt => [m[0] * p[0] + m[1] * p[1], m[2] * p[0] + m[3] * p[1]];

/** Apply A, then B: the result is the single transformation B·A. */
export default defineScene({
  id: 'ch11/compose2', title: 'تحويلان وراء بعض · Composition', duration: 10, camera: '2d',
  draw(g, { t }) {
    const k1 = easeInOutCubic(progress(t, 0.5, 2.5));
    const k2 = easeInOutCubic(progress(t, 4.5, 2.5));
    const m = k2 > 0 ? mixMat(A, BA, k2) : mixMat(I, A, k1);
    drawTransformedGrid(g, m, 8);
    drawPolyline(g, SQUARE.map((p) => apply(m, p)), COL.accent);
    addLabel(g, k2 > 0 ? 'B·A' : 'A', [-6.5, 6.5], css(COL.accent), { fontSize: 52, scale: [1.6, 0.5] });
  },
});
