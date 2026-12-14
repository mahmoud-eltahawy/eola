import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawInfiniteLine, drawPolyline, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

/** Every solution of 2x + y = 4 is a point on the line; (2, 1) is its normal direction. */
export default defineScene({
  id: 'ch04/line', title: 'معادلة كخط · An equation is a line', duration: 10, camera: '2d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xy', alpha: 0.45 });
    drawInfiniteLine(g, [2, 0], [1, -2], COL.accent, { thickness: 3 });
    drawVector3(g, [0, 0], [2, 1], COL.muted, { alpha: 0.5 });

    // a point walking along the line: always satisfies the equation
    const s = 2.5 * Math.sin(t * 0.8);
    const p: Pt = [2 + s, -2 * s];
    drawPolyline(g, [[p[0] - 0.12, p[1]], [p[0], p[1] + 0.12], [p[0] + 0.12, p[1]], [p[0], p[1] - 0.12], [p[0] - 0.12, p[1]]], COL.v);

    addLabel(g, '2x + y = 4', [-4.2, 5.2], css(COL.accent), { fontSize: 48, scale: [3, 0.75] });
    addLabel(g, `(${p[0].toFixed(1)}, ${p[1].toFixed(1)})`, [p[0] + 1.7, p[1] + 0.6], css(COL.v), { fontSize: 36 });
    addLabel(g, '(2, 1)', [2.2, 1.5], css(COL.muted), { fontSize: 34 });
  },
});
