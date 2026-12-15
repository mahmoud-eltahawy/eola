import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawSegments, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';

export default defineScene({
  id: 'ch18/ortho', title: 'Orthographic projection', duration: 9, camera: '3d',
  controls: [control('z', 'height z', 2, -4, 4)],
  draw(g, { params: { z } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.5 });
    drawVector3(g, [0, 0, 0], [2, 1, z], COL.v);
    drawVector3(g, [0, 0, 0], [2, 1, 0], COL.scaled, { alpha: 0.75 });
    drawSegments(g, [[2, 1, z], [2, 1, 0]], COL.muted, { dashed: true, alpha: 0.7 });
    addLabel(g, 'point', [2.6, 1.6, z + 0.4], css(COL.v), { fontSize: 34 });
    addLabel(g, 'projection', [2.6, 1.6, 0.4], css(COL.scaled), { fontSize: 30 });
    addLabel(g, 'z is dropped', [0, -6.4, 0], css(COL.muted), { fontSize: 30 });
  },
});
