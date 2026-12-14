import { COL, css } from '~/core/colors';
import { progress } from '~/core/math';
import { addLabel, drawGrid, drawInfiniteLine, drawPolyline } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const diamond = (p: Pt, r: number): readonly Pt[] => [
  [p[0] - r, p[1]], [p[0], p[1] + r], [p[0] + r, p[1]], [p[0], p[1] - r], [p[0] - r, p[1]],
];

/** Two equations = two lines; the solution is the point they share. */
export default defineScene({
  id: 'ch04/intersection', title: 'نظام كنقطة تقاطع · A system is an intersection', duration: 10, camera: '2d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xy', alpha: 0.45 });
    const p1 = progress(t, 0.5, 0.8);
    const p2 = progress(t, 2, 0.8);
    const p3 = progress(t, 3.5, 0.8);
    if (p1 > 0) drawInfiniteLine(g, [3, 0], [1, -1], COL.x, { thickness: 3, alpha: p1 });
    if (p2 > 0) drawInfiniteLine(g, [1, 0], [1, 1], COL.y, { thickness: 3, alpha: p2 });
    if (p3 > 0) drawPolyline(g, diamond([2, 1], 0.15 * p3), COL.v);
    addLabel(g, 'x + y = 3', [0.6, 3.8], css(COL.x), { fontSize: 40 });
    addLabel(g, 'x − y = 1', [2.2, -1.4], css(COL.y), { fontSize: 40 });
    if (p3 > 0.5) addLabel(g, 'الحل (2, 1)', [3.2, 2.2], css(COL.v), { fontSize: 40 });
  },
});
