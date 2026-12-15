import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawInfiniteLine, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';

export default defineScene({
  id: 'ch20/orthocomp', title: 'Orthogonal complement', duration: 8, camera: '2d',
  controls: [control('vx', 'v.x', 3, -4, 4), control('vy', 'v.y', 2, -4, 4)],
  draw(g, { params: { vx, vy } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.45 });
    drawInfiniteLine(g, [0, 0], [vx, vy], COL.v, { alpha: 0.45 });
    drawInfiniteLine(g, [0, 0], [-vy, vx], COL.scaled, { alpha: 0.45 });
    drawVector3(g, [0, 0], [vx, vy], COL.v);
    drawVector3(g, [0, 0], [-vy, vx], COL.scaled);
    addLabel(g, 'v', [vx + 0.4, vy + 0.4], css(COL.v), { fontSize: 34 });
    addLabel(g, 'n', [-vy + 0.4, vx + 0.4], css(COL.scaled), { fontSize: 34 });
    addLabel(g, `v · n = ${vx * -vy + vy * vx}`, [-4.4, 5.6], css(COL.muted), { fontSize: 30 });
  },
});
