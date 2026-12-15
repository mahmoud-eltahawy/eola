import { COL, css } from '~/core/colors';
import { addLabel, addMatrixLabel, drawGrid, drawPolyline } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const SQUARE: readonly Pt[] = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]];

export default defineScene({
  id: 'ch21/rotmat', title: 'The rotation matrix', duration: 8, camera: '2d',
  controls: [control('deg', 'angle', 30, 0, 360, 15)],
  draw(g, { params: { deg } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.4 });
    const a = (deg * Math.PI) / 180;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const turned = SQUARE.map(([x, y]): Pt => [x * cos - y * sin, x * sin + y * cos]);
    drawPolyline(g, SQUARE, COL.muted, { alpha: 0.4 });
    drawPolyline(g, turned, COL.v);
    addLabel(g, `det = ${(cos * cos + sin * sin).toFixed(2)}`, [-4.6, 5.6], css(COL.muted), { fontSize: 30 });
    addMatrixLabel(g, [[cos.toFixed(2), (-sin).toFixed(2)], [sin.toFixed(2), cos.toFixed(2)]], [-4.8, 3.8], css(COL.accent), {
      cellW: 64, rowH: 52, fontSize: 30, rowHeight: 0.5,
    });
  },
});
