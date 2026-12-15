import { COL, css } from '~/core/colors';
import { easeOutCubic, progress } from '~/core/math';
import { addLabel, drawGrid, drawPolyline } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import { drawEquation } from './rowops';

/** Back-substitution: y is known, so x follows from the first equation. */
export default defineScene({
  id: 'ch16/backsub', title: 'التعويض العكسي · Back-substitution', duration: 9, camera: '2d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xy', alpha: 0.3 });
    drawEquation(g, 1, 1, 3, COL.x);
    drawEquation(g, 0, -2, -2, COL.y);
    const k = easeOutCubic(progress(t, 1, 2));
    if (k > 0) {
      drawPolyline(g, [[2, 1], [2, 0]], COL.muted, { dashed: true, alpha: k * 0.8 });
      addLabel(g, 'x = 2', [2.3, 0.4], css(COL.x), { fontSize: 36 });
    }
    if (t > 3) {
      drawPolyline(g, [[2, 1], [0, 1]], COL.muted, { dashed: true, alpha: 0.8 });
      addLabel(g, 'y = 1', [-1.4, 1.4], css(COL.y), { fontSize: 36 });
    }
    if (t > 4) addLabel(g, 'الحل (2, 1)', [3, 2], css(COL.v), { fontSize: 36, scale: [2.4, 0.6] });
  },
});
