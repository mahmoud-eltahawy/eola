import { COL, css } from '~/core/colors';
import { mixMat, mulMat, progress, type Mat2 } from '~/core/math';
import { addLabel, drawPolyline } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const R: Mat2 = [0, -1, 1, 0]; // rotate 90°
const H: Mat2 = [1, 1, 0, 1];  // shear
const RH = mulMat(R, H);       // apply H first, then R
const HR = mulMat(H, R);       // apply R first, then H
const SQUARE: readonly Pt[] = [[0, 0], [1.4, 0], [1.4, 1.4], [0, 1.4], [0, 0]];
const apply = (m: Mat2, p: Pt): Pt => [m[0] * p[0] + m[1] * p[1], m[2] * p[0] + m[3] * p[1]];

/** The same two moves in the other order give a different result: AB ≠ BA. */
export default defineScene({
  id: 'ch11/order', title: 'الترتيب يهم · Order matters', duration: 10, camera: '2d',
  draw(g, { t }) {
    const k = progress(t, 0.5, 3);
    const a = mixMat([1, 0, 0, 1], RH, k);
    const b = mixMat([1, 0, 0, 1], HR, k);
    drawPolyline(g, SQUARE.map((p) => apply(a, p)), COL.accent);
    drawPolyline(g, SQUARE.map((p) => apply(b, p)), COL.v);
    addLabel(g, 'R بعد H', [-6.5, 6.5], css(COL.accent), { fontSize: 38, scale: [2.4, 0.6] });
    addLabel(g, 'H بعد R', [-6.5, 5.6], css(COL.v), { fontSize: 38, scale: [2.4, 0.6] });
  },
});
