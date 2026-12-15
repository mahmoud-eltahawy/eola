import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawSegments, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';

export default defineScene({
  id: 'ch23/ray', title: 'A ray meets a line', duration: 8, camera: '2d',
  controls: [control('dx', 'direction x', 2, 0.5, 3), control('dy', 'direction y', 1, -2, 2)],
  draw(g, { params: { dx, dy } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.4 });
    drawSegments(g, [[1, -6], [1, 6]], COL.accent, { thickness: 2 });
    const t = 1 / dx;
    drawVector3(g, [0, 0], [dx, dy], COL.v, { alpha: 0.7 });
    drawSegments(g, [[0, 0], [1, dy / dx]], COL.muted, { dashed: true, alpha: 0.7 });
    drawSegments(g, [[1 - 0.15, dy / dx], [1 + 0.15, dy / dx], [1, dy / dx - 0.15], [1, dy / dx + 0.15]], COL.scaled, { thickness: 3 });
    addLabel(g, 'd', [dx + 0.3, dy + 0.3], css(COL.v), { fontSize: 32 });
    addLabel(g, `t = ${t.toFixed(2)}`, [1.2, dy / dx + 0.5], css(COL.scaled), { fontSize: 30 });
    addLabel(g, `hit = (1, ${(dy / dx).toFixed(2)})`, [1.2, dy / dx - 0.6], css(COL.muted), { fontSize: 28 });
  },
});
