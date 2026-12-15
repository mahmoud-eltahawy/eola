import { COL, css } from '~/core/colors';
import { dot } from '~/core/math';
import { addLabel, drawGrid, drawInfiniteLine, drawSegments, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

/** The row [a b] IS the vector (a, b): applying the row equals dotting with it. */
export default defineScene({
  id: 'ch13/rowvec', title: 'الصف هو المتجه · The row is a vector', duration: 10, camera: '2d',
  controls: [control('a', 'a', 2), control('b', 'b', 1), control('px', 'px', 3, -4, 4, 1), control('py', 'py', 1, -4, 4, 1)],
  draw(g, { params: { a, b, px, py } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.3 });
    const w: Pt = [a, b];
    const p: Pt = [px, py];
    const w2 = dot(w, w);
    drawVector3(g, [0, 0], p, COL.v, { headLength: 0.22 });
    addLabel(g, 'p', [p[0] + 0.35, p[1] + 0.4], css(COL.v));
    if (w2 > 0.01) {
      const unit: Pt = [w[0] / w2, w[1] / w2];
      drawInfiniteLine(g, [0, 0], w, COL.accent, { alpha: 0.5 });
      const ticks: Pt[] = [];
      for (let k = -6; k <= 6; k++) {
        const q: Pt = [k * unit[0], k * unit[1]];
        ticks.push([q[0] - 0.06 * w[1], q[1] + 0.06 * w[0]], [q[0] + 0.06 * w[1], q[1] - 0.06 * w[0]]);
      }
      drawSegments(g, ticks, COL.muted, { alpha: 0.6 });
      const value = dot(w, p);
      const proj: Pt = [value * unit[0], value * unit[1]];
      drawSegments(g, [p, proj], COL.muted, { dashed: true, alpha: 0.6 });
      drawVector3(g, [0, 0], proj, COL.accent, { headLength: 0.18 });
    }
    drawVector3(g, [0, 0], w, COL.x, { headLength: 0.22 });
    addLabel(g, 'w = [a b]', [w[0] + 0.35, w[1] + 0.4], css(COL.x));
    addLabel(g, `[a b]·p = ${a * px + b * py}`, [-6.5, 6.4], css(COL.accent), { fontSize: 38, scale: [3, 0.7] });
    addLabel(g, `w·p = ${dot(w, p)}`, [-6.5, 5.5], css(COL.x), { fontSize: 38, scale: [3, 0.7] });
  },
});
