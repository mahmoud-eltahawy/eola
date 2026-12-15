import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawInfiniteLine, drawPolyline } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { G, Pt } from '~/engine/types';

const diamond = (p: Pt, r: number): readonly Pt[] => [
  [p[0] - r, p[1]], [p[0], p[1] + r], [p[0] + r, p[1]], [p[0], p[1] - r], [p[0] - r, p[1]],
];

/** The line a·x + b·y = c (through the point a·c/(a²+b²), b·c/(a²+b²)). */
export const drawEquation = (g: G, a: number, b: number, c: number, color: number, alpha = 1): void => {
  const n2 = a * a + b * b;
  if (n2 < 1e-6) return;
  drawInfiniteLine(g, [(a * c) / n2, (b * c) / n2], [-b, a], color, { alpha, thickness: 2.5 });
};

/** Adding a multiple of one row to another rotates its line around the solution. */
export default defineScene({
  id: 'ch16/rowops', title: 'العمليات الصفية · Row operations', duration: 10, camera: '2d',
  controls: [control('k', 'k', 0, 0, 2, 0.25)],
  draw(g, { params: { k } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.3 });
    drawEquation(g, 1, 1, 3, COL.x);
    drawEquation(g, 1 - k, -1 - k, 1 - 3 * k, COL.y);
    drawPolyline(g, diamond([2, 1], 0.12), COL.v);
    addLabel(g, 'R1: x + y = 3', [-6.5, 6.4], css(COL.x), { fontSize: 34, scale: [2.8, 0.6] });
    addLabel(g, `R2 − k·R1 = (${(1 - k).toFixed(1)})x + (${(-1 - k).toFixed(1)})y = ${(1 - 3 * k).toFixed(1)}`, [-6.5, 5.5], css(COL.y), { fontSize: 30, scale: [5, 0.6] });
    addLabel(g, 'الحل (2, 1)', [3, 2], css(COL.v), { fontSize: 34, scale: [2.4, 0.6] });
  },
});
