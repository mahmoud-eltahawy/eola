import { COL, css } from '~/core/colors';
import { dot } from '~/core/math';
import { addLabel, drawGrid, drawPolyline, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const U: Pt = [4, 0];

/** The dot product is |u| times the length of v's shadow on u; watch it while v turns. */
export default defineScene({
  id: 'ch05/projection', title: 'الإسقاط · Projection', duration: 12, camera: '2d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xy', alpha: 0.4 });
    const angle = t * 0.5;
    const v: Pt = [3.2 * Math.cos(angle), 3.2 * Math.sin(angle)];
    const k = dot(U, v) / dot(U, U);
    const proj: Pt = [U[0] * k, U[1] * k];
    drawVector3(g, [0, 0], U, COL.x, { headLength: 0.25 });
    drawVector3(g, [0, 0], v, COL.v, { headLength: 0.25 });
    drawPolyline(g, [v, proj], COL.muted, { dashed: true, alpha: 0.8 });
    drawVector3(g, [0, 0], proj, COL.accent, { headLength: 0.2 });
    addLabel(g, 'u', [U[0] + 0.4, 0.4], css(COL.x));
    addLabel(g, 'v', [v[0] + 0.4, v[1] + 0.4], css(COL.v));
    addLabel(g, `|proj| = ${Math.hypot(proj[0], proj[1]).toFixed(1)}`, [-6.8, 6.4], css(COL.accent), { fontSize: 36, scale: [2.8, 0.7] });
    addLabel(g, `u·v = ${dot(U, v).toFixed(1)}`, [-6.8, 5.5], css(COL.v), { fontSize: 36, scale: [2.8, 0.7] });
  },
});
