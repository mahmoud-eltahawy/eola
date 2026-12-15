import { COL, css } from '~/core/colors';
import { addLabel, addMatrixLabel, drawGrid, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';

export default defineScene({
  id: 'ch17/lift', title: 'Translation becomes a shear at w = 1', duration: 9, camera: '2d',
  controls: [
    control('px', 'point x', 1, -3, 3),
    control('py', 'point y', 2, -3, 3),
    control('tx', 'shift x', 2, -3, 3),
    control('ty', 'shift y', 1, -3, 3),
  ],
  draw(g, { params: { px, py, tx, ty } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.45 });
    drawVector3(g, [0, 0], [px, py], COL.v, { headLength: 0.18, headWidth: 0.1 });
    drawVector3(g, [0, 0], [px + tx, py + ty], COL.scaled, { headLength: 0.18, headWidth: 0.1 });
    addLabel(g, 'p', [px + 0.4, py + 0.4], css(COL.v), { fontSize: 34 });
    addLabel(g, 'p + t', [px + tx + 0.4, py + ty + 0.4], css(COL.scaled), { fontSize: 34 });

    const opts = { cellW: 64, rowH: 56, fontSize: 36, rowHeight: 0.5 } as const;
    addMatrixLabel(g, [[1, 0, tx], [0, 1, ty], [0, 0, 1]], [-5.2, 5.4], css(COL.accent), opts);
    addMatrixLabel(g, [[px], [py], [1]], [-1.8, 5.4], css(COL.v), opts);
    addMatrixLabel(g, [[px + tx], [py + ty], [1]], [1.6, 5.4], css(COL.scaled), opts);
    addLabel(g, '=', [-3.4, 5.4], css(COL.muted), { fontSize: 48 });
    addLabel(g, '=', [0, 5.4], css(COL.muted), { fontSize: 48 });
    addLabel(g, 'the last coordinate stays 1', [0.4, -6.6], css(COL.muted), { fontSize: 30 });
  },
});
