import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawSegments, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';

export default defineScene({
  id: 'ch18/pinhole', title: 'The pinhole camera', duration: 9, camera: '2d',
  controls: [control('d', 'depth', 3, 1.2, 6), control('h', 'height', 2, -4, 4)],
  draw(g, { params: { d, h } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.45 });
    drawSegments(g, [[1, -6], [1, 6]], COL.accent, { thickness: 2 });
    drawSegments(g, [[0, 0], [d, h]], COL.muted, { dashed: true, alpha: 0.6 });
    drawVector3(g, [0, 0], [d, h], COL.v, { headLength: 0.18, headWidth: 0.1 });
    const screenY = h / d;
    drawVector3(g, [0, 0], [1, screenY], COL.scaled, { headLength: 0.16, headWidth: 0.09 });
    addLabel(g, 'camera', [0.2, -6.4], css(COL.muted), { fontSize: 30 });
    addLabel(g, 'screen x = 1', [1.5, 5.4], css(COL.accent), { fontSize: 30 });
    addLabel(g, 'point', [d + 0.4, h + 0.4], css(COL.v), { fontSize: 32 });
    addLabel(g, `screen y = ${screenY.toFixed(2)}`, [1.4, screenY - 0.6], css(COL.scaled), { fontSize: 30 });
  },
});
