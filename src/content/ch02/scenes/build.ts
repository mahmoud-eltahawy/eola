import { COL, css } from '~/core/colors';
import { addLabel, addMatrixLabel, drawGrid, drawPolyline, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';

export default defineScene({
  id: 'ch02/build', title: 'ابنِ المتجه بنفسك', duration: 10, camera: '2d',
  controls: [control('a', 'a', 3, -4, 4), control('b', 'b', 2, -4, 4)],
  task: { goal: ({ a, b }) => a === 3 && b === -1 },
  draw(g, { params: { a, b } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.5 });
    drawVector3(g, [0, 0], [1, 0], COL.x, { alpha: 0.35, headLength: 0.25 });
    drawVector3(g, [0, 0], [0, 1], COL.y, { alpha: 0.35, headLength: 0.25 });
    drawVector3(g, [0, 0], [a, 0], COL.x);              // a copies of î
    drawVector3(g, [a, 0], [0, b], COL.y);              // then b copies of ĵ
    drawPolyline(g, [[0, b], [a, b]], COL.muted, { dashed: true, alpha: 0.6 });
    drawVector3(g, [0, 0], [a, b], COL.v);              // the result
    addLabel(g, `${a} × î`, [a / 2, a >= 0 ? -0.7 : 0.7], css(COL.x), { fontSize: 44 });
    addLabel(g, `${b} × ĵ`, [a + (a >= 0 ? 1.1 : -1.1), b / 2], css(COL.y), { fontSize: 44 });
    addMatrixLabel(g, [[a], [b]], [a * 0.5 - 1.6, b * 0.5 + 1.1], css(COL.v), { rowHeight: 0.75 });
  },
});
