import { COL, css } from '~/core/colors';
import { easeOutCubic, progress } from '~/core/math';
import { addLabel, drawAxes, drawGrid, drawPolyline, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';

const [TX, TY, TZ] = [2, 1, 1.5] as const;

export default defineScene({
  id: 'ch01/threeD', title: 'البعد الثالث', duration: 12, camera: '3d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xz', alpha: 0.6, fade: true });
    drawAxes(g, { threeD: true, thickness: 1.5, alpha: 0.6 });
    if (t > 0.8) {
      addLabel(g, 'س (x)', [5.5, 0.3, 0], css(COL.x));
      addLabel(g, 'ص (y)', [0.3, 5.5, 0], css(COL.y));
      addLabel(g, 'ع (z)', [0.3, 0.3, 5.5], css(COL.z));
    }
    const vp = easeOutCubic(progress(t, 1.8, 1.1));
    if (vp > 0) {
      drawVector3(g, [0, 0, 0], [TX * vp, TY * vp, TZ * vp], COL.v);
      if (vp > 0.85) addLabel(g, 'v', [TX + 0.5, TY + 0.5, TZ + 0.5], css(COL.v));
    }
    if (t > 3.5) {
      const gp = easeOutCubic(progress(t, 3.5, 0.9));
      drawPolyline(g, [[0, 0, 0], [TX, 0, 0], [TX, TY, 0], [TX, TY, TZ]], COL.muted, { dashed: true, alpha: gp * 0.7 });
      addLabel(g, '2', [1, 0.4, 0], css(COL.x));
      addLabel(g, '1', [2.5, 0.5, 0], css(COL.y));
      addLabel(g, '1.5', [2, 1.5, 1], css(COL.z));
    }
  },
});
