import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawSegments, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';

const U = [2, 1] as const;

export default defineScene({
  id: 'ch20/proj', title: 'Projection onto a line', duration: 9, camera: '2d',
  controls: [control('px', 'p.x', 3, -4, 4), control('py', 'p.y', 3, -4, 4)],
  draw(g, { params: { px, py } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.45 });
    drawVector3(g, [0, 0], [U[0], U[1]], COL.x, { alpha: 0.6 });
    drawVector3(g, [0, 0], [px, py], COL.v);
    const k = (px * U[0] + py * U[1]) / (U[0] * U[0] + U[1] * U[1]);
    const proj = [k * U[0], k * U[1]] as const;
    drawVector3(g, [0, 0], [proj[0], proj[1]], COL.scaled);
    drawSegments(g, [[px, py], [proj[0], proj[1]]], COL.muted, { dashed: true, alpha: 0.7 });
    addLabel(g, 'u', [U[0] + 0.4, U[1] + 0.4], css(COL.x), { fontSize: 32 });
    addLabel(g, 'p', [px + 0.4, py + 0.4], css(COL.v), { fontSize: 32 });
    addLabel(g, 'proj', [proj[0] + 0.4, proj[1] - 0.5], css(COL.scaled), { fontSize: 30 });
    addLabel(g, `(p·u)/(u·u) = ${k.toFixed(2)}`, [-4.4, 5.6], css(COL.muted), { fontSize: 28 });
  },
});
