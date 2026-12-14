import { COL, css } from '~/core/colors';
import { cross3, easeOutCubic, progress, type Vec3 } from '~/core/math';
import { addLabel, drawAxes, drawGrid, drawPolyline, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';

const U: Vec3 = [2, 1, 0.5];
const V: Vec3 = [0.5, 2, 1];

/** u × v is perpendicular to both, with length = parallelogram area; right-hand rule. */
export default defineScene({
  id: 'ch05/cross3d', title: 'الضرب الاتجاهي · Cross product', duration: 10, camera: '3d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xz', alpha: 0.4, fade: true });
    drawAxes(g, { threeD: true, thickness: 1.5, alpha: 0.5 });
    const c = cross3(U, V);
    const grow = easeOutCubic(progress(t, 2.5, 1.2));
    drawVector3(g, [0, 0, 0], U, COL.x);
    drawVector3(g, [0, 0, 0], V, COL.y);
    drawPolyline(g, [[0, 0, 0], U, [U[0] + V[0], U[1] + V[1], U[2] + V[2]], V, [0, 0, 0]], COL.muted, { dashed: true, alpha: 0.6 });
    if (grow > 0) drawVector3(g, [0, 0, 0], [c[0] * grow, c[1] * grow, c[2] * grow], COL.v);
    addLabel(g, 'u', [U[0] + 0.4, U[1] + 0.4, U[2]], css(COL.x));
    addLabel(g, 'v', [V[0] + 0.4, V[1] + 0.4, V[2]], css(COL.y));
    if (grow > 0.5) addLabel(g, 'u × v', [c[0] + 0.4, c[1] + 0.4, c[2] + 0.4], css(COL.v));
  },
});
