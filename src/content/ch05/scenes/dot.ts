import { COL, css } from '~/core/colors';
import { dot } from '~/core/math';
import { addLabel, drawGrid, drawPolyline, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';

/** Component-wise product: u·v = ux·vx + uy·vy, matching the geometric meaning. */
export default defineScene({
  id: 'ch05/dot', title: 'الضرب القياسي حسابيًا · Dot product', duration: 10, camera: '2d',
  controls: [
    control('ux', 'ux', 3, -4, 4, 1), control('uy', 'uy', 1, -4, 4, 1),
    control('vx', 'vx', 1, -4, 4, 1), control('vy', 'vy', 2, -4, 4, 1),
  ],
  draw(g, { params: { ux, uy, vx, vy } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.35 });
    const u = [ux, uy] as const;
    const v = [vx, vy] as const;
    const k = dot(u, v) / (dot(u, u) || 1);
    const proj = [u[0] * k, u[1] * k] as const;
    drawVector3(g, [0, 0], u, COL.x, { headLength: 0.25 });
    drawVector3(g, [0, 0], v, COL.y, { headLength: 0.25 });
    drawPolyline(g, [v, proj], COL.muted, { dashed: true, alpha: 0.8 });
    drawVector3(g, [0, 0], proj, COL.accent, { headLength: 0.2 });
    addLabel(g, 'u', [ux + 0.4, uy + 0.4], css(COL.x));
    addLabel(g, 'v', [vx + 0.4, vy + 0.4], css(COL.y));
    addLabel(g, `u·v = ${ux}×${vx} + ${uy}×${vy} = ${dot(u, v)}`, [-6.2, 6.4], css(COL.v), { fontSize: 34, scale: [3.4, 0.7] });
  },
});
