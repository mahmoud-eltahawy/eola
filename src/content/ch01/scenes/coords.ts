import { COL, css } from '~/core/colors';
import { easeOutCubic, progress } from '~/core/math';
import { addLabel, addMatrixLabel, drawGrid, drawPolyline, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';

const [X, Y] = [2, 1] as const;

export default defineScene({
  id: 'ch01/coords', title: 'الإحداثيات · Coordinates', duration: 11, camera: '2d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xy', alpha: 0.6 });
    const vp = easeOutCubic(progress(t, 0.5, 1.2));
    if (vp > 0) drawVector3(g, [0, 0, 0], [X * vp, Y * vp], COL.v);
    if (t > 1.2) {
      addLabel(g, 'س (x)', [X + 0.9, -0.5], css(COL.x));
      addLabel(g, 'ص (y)', [-0.9, Y + 0.7], css(COL.y));
    }
    if (t > 2.5) {
      const gp = easeOutCubic(progress(t, 2.5, 0.9));
      drawPolyline(g, [[0, 0], [X, 0], [X, Y]], COL.muted, { dashed: true, alpha: gp * 0.7 });
      addLabel(g, '2', [1, -0.5], css(COL.x));
      addLabel(g, '1', [2.5, 0.5], css(COL.y));
    }
    if (t > 4) addMatrixLabel(g, [[X], [Y]], [3.6, 2.6], css(COL.v), { rowHeight: 0.8 });
  },
});
