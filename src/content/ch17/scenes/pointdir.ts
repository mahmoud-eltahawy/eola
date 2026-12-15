import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';

const SHIFT = [2, 1] as const;

export default defineScene({
  id: 'ch17/pointdir', title: 'Points move, directions do not', duration: 9, camera: '2d',
  controls: [
    control('px', 'point x', 1, -3, 3),
    control('py', 'point y', 2, -3, 3),
    control('dx', 'direction x', 2, -2, 2),
    control('dy', 'direction y', -1, -2, 2),
  ],
  draw(g, { params: { px, py, dx, dy } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.45 });
    drawVector3(g, [0, 0], [px, py], COL.v, { headLength: 0.18, headWidth: 0.1 });
    drawVector3(g, [px, py], [dx, dy], COL.scaled, { headLength: 0.18, headWidth: 0.1 });
    addLabel(g, 'point', [px + 0.4, py + 0.4], css(COL.v), { fontSize: 32 });

    drawVector3(g, [0, 0], [px + SHIFT[0], py + SHIFT[1]], COL.muted, { alpha: 0.5, headLength: 0.18, headWidth: 0.1 });
    drawVector3(g, [px + SHIFT[0], py + SHIFT[1]], [dx, dy], COL.muted, { alpha: 0.5, headLength: 0.18, headWidth: 0.1 });
    addLabel(g, 'translated point', [px + SHIFT[0] - 1, py + SHIFT[1] + 0.5], css(COL.muted), { fontSize: 30 });
    addLabel(g, 'same direction', [px + dx / 2, py + dy / 2 - 0.8], css(COL.scaled), { fontSize: 30 });
    addLabel(g, 'shift (2, 1)', [1, -3.2], css(COL.muted), { fontSize: 28 });
  },
});
