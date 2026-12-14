import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const U: Pt = [3, 1];
const V: Pt = [1, 2.5];

/** |u × v| (the z component in 2D) is the parallelogram area = |det| from chapter 3. */
export default defineScene({
  id: 'ch05/crossarea', title: 'المساحة · Area', duration: 10, camera: '2d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xy', alpha: 0.35 });
    const k = 0.5 + 0.5 * Math.sin(t * 0.6);
    const v: Pt = [V[0] + k * 1.2, V[1]];
    const area = Math.abs(U[0] * v[1] - U[1] * v[0]);
    drawPolyline(g, [[0, 0], U, [U[0] + v[0], U[1] + v[1]], v, [0, 0]], COL.accent, { alpha: 0.8 });
    drawVector3(g, [0, 0], U, COL.x, { headLength: 0.25 });
    drawVector3(g, [0, 0], v, COL.y, { headLength: 0.25 });
    addLabel(g, 'u', [U[0] + 0.4, U[1] + 0.4], css(COL.x));
    addLabel(g, 'v', [v[0] + 0.4, v[1] + 0.4], css(COL.y));
    addLabel(g, `|u × v| = ${area.toFixed(2)}`, [-6.5, 6.4], css(COL.v), { fontSize: 38, scale: [3, 0.7] });
    addLabel(g, `|det| = ${area.toFixed(2)}`, [-6.5, 5.5], css(COL.muted), { fontSize: 34, scale: [3, 0.7] });
  },
});
