import { COL, css } from '~/core/colors';
import { dot } from '~/core/math';
import { addLabel, drawInfiniteLine, drawPolyline, drawSegments, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const W: Pt = [2, 1];
const W2 = dot(W, W);
/** The number line is spaced so that the point at tick k satisfies w·p = k. */
const UNIT: Pt = [W[0] / W2, W[1] / W2];

/** T(x, y) = 2x + y: a linear map to the number line, drawn as a line of ticks in the plane. */
export default defineScene({
  id: 'ch13/functional', title: 'من متجه إلى عدد · A functional', duration: 11, camera: '2d',
  draw(g, { t }) {
    drawInfiniteLine(g, [0, 0], W, COL.accent, { alpha: 0.6 });
    const ticks: Pt[] = [];
    for (let k = -8; k <= 8; k++) {
      const p: Pt = [k * UNIT[0], k * UNIT[1]];
      ticks.push([p[0] - 0.06 * W[1], p[1] + 0.06 * W[0]], [p[0] + 0.06 * W[1], p[1] - 0.06 * W[0]]);
      if (k % 2 === 0) addLabel(g, String(k), [p[0] + 0.25, p[1] + 0.35], css(COL.muted), { fontSize: 28 });
    }
    drawSegments(g, ticks, COL.muted, { alpha: 0.7 });

    const v: Pt = [3 * Math.cos(t * 0.5), 3 * Math.sin(t * 0.5)];
    const value = dot(W, v);
    const proj: Pt = [value * UNIT[0], value * UNIT[1]];
    drawVector3(g, [0, 0], v, COL.v, { headLength: 0.2 });
    drawPolyline(g, [v, proj], COL.muted, { dashed: true, alpha: 0.7 });
    drawVector3(g, [0, 0], W, COL.accent, { headLength: 0.18 });
    addLabel(g, `T(v) = 2x + y = ${value.toFixed(1)}`, [-6.5, 6.4], css(COL.accent), { fontSize: 38, scale: [3.4, 0.7] });
  },
});
