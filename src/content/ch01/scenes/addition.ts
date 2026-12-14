import { COL, css } from '~/core/colors';
import { easeOutCubic, progress } from '~/core/math';
import { addLabel, drawGrid, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';

const U = [1, 2] as const;
const V = [3, -1] as const;
const SUM = [U[0] + V[0], U[1] + V[1]] as const;

export default defineScene({
  id: 'ch01/addition', title: 'جمع المتجهات · Vector addition', duration: 11, camera: '2d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xy', alpha: 0.55 });
    const up = easeOutCubic(progress(t, 0, 1.1));
    if (up > 0) drawVector3(g, [0, 0], [U[0] * up, U[1] * up], COL.v);
    if (up > 0.85) addLabel(g, 'u', [U[0] + 0.4, U[1] + 0.4], css(COL.v));
    const vp = easeOutCubic(progress(t, 2, 1.1));
    if (vp > 0) drawVector3(g, U, [V[0] * vp, V[1] * vp], COL.scaled);
    if (vp > 0.85) addLabel(g, 'v', [SUM[0] + 0.4, SUM[1] + 0.4], css(COL.scaled));
    const sp = easeOutCubic(progress(t, 4, 1.1));
    if (sp > 0) drawVector3(g, [0, 0], [SUM[0] * sp, SUM[1] * sp], COL.sum);
    if (sp > 0.75) addLabel(g, 'u + v', [SUM[0] + 0.8, SUM[1] + 0.6], css(COL.sum));
  },
});
