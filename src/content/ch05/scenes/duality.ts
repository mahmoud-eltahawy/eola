import { COL, css } from '~/core/colors';
import { dot } from '~/core/math';
import { addLabel, drawInfiniteLine, drawPolyline, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const W: Pt = [2, 1];

/** A linear map to the number line *is* a dot product: the row [2 3] is the vector (2, 3). */
export default defineScene({
  id: 'ch05/duality', title: 'الازدواجية · Duality', duration: 10, camera: '2d',
  draw(g, { t }) {
    drawInfiniteLine(g, [0, 0], W, COL.accent, { alpha: 0.5 });
    drawVector3(g, [0, 0], W, COL.accent, { headLength: 0.2 });
    addLabel(g, 'w = (2, 1)', [W[0] + 0.5, W[1] + 0.5], css(COL.accent), { fontSize: 36 });
    // a probe vector turning slowly, and its shadow on w
    const p: Pt = [3 * Math.cos(t * 0.6), 3 * Math.sin(t * 0.6)];
    const k = dot(W, p) / dot(W, W);
    const proj: Pt = [W[0] * k, W[1] * k];
    drawVector3(g, [0, 0], p, COL.v, { headLength: 0.2 });
    drawPolyline(g, [p, proj], COL.muted, { dashed: true, alpha: 0.7 });
    drawPolyline(g, [
      [proj[0] - 0.1, proj[1]], [proj[0], proj[1] + 0.1], [proj[0] + 0.1, proj[1]], [proj[0], proj[1] - 0.1], [proj[0] - 0.1, proj[1]],
    ], COL.y);
    addLabel(g, `p = (${p[0].toFixed(1)}, ${p[1].toFixed(1)})`, [-6.5, 6.4], css(COL.v), { fontSize: 34, scale: [2.8, 0.7] });
    addLabel(g, `[2 1]·p = ${dot(W, p).toFixed(1)}`, [-6.5, 5.5], css(COL.y), { fontSize: 34, scale: [2.8, 0.7] });
  },
});
