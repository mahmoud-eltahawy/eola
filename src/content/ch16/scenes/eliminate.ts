import { COL, css } from '~/core/colors';
import { easeInOutCubic, progress } from '~/core/math';
import { addLabel, addMatrixLabel, drawGrid, drawPolyline } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';
import { drawEquation } from './rowops';

const diamond = (p: Pt, r: number): readonly Pt[] => [
  [p[0] - r, p[1]], [p[0], p[1] + r], [p[0] + r, p[1]], [p[0], p[1] - r], [p[0] - r, p[1]],
];
const f = (n: number): string => (Math.round(n * 10) / 10).toString();

/** Eliminate: R2 ← R2 − R1 turns the second line horizontal, so y is read directly. */
export default defineScene({
  id: 'ch16/eliminate', title: 'الحذف · Elimination', duration: 10, camera: '2d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xy', alpha: 0.3 });
    const k = easeInOutCubic(progress(t, 1, 3));
    drawEquation(g, 1, 1, 3, COL.x);
    drawEquation(g, 1 - k, -1 - k, 1 - 3 * k, COL.y);
    drawPolyline(g, diamond([2, 1], 0.12), COL.v);
    addMatrixLabel(g, [['1', '1'], [f(1 - k), f(-1 - k)]], [-5.4, 5.2], css(COL.muted), { rowHeight: 0.7 });
    if (t > 4.5) addLabel(g, 'y = 1', [0.4, 1.4], css(COL.y), { fontSize: 38 });
    if (t > 4.5) addLabel(g, 'x + y = 3', [-6.5, 6.4], css(COL.x), { fontSize: 34, scale: [2.8, 0.6] });
  },
});
