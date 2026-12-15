import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const square = (x: number, y: number): readonly Pt[] => [
  [x, y], [x + 2, y], [x + 2, y + 2], [x, y + 2], [x, y],
];

export default defineScene({
  id: 'ch17/translate', title: 'Translation moves the origin', duration: 8, camera: '2d',
  controls: [control('tx', 'shift x', 2, -3, 3), control('ty', 'shift y', 1, -3, 3)],
  draw(g, { params: { tx, ty } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.5 });
    drawPolyline(g, square(0, 0), COL.muted, { alpha: 0.7 });
    drawPolyline(g, square(tx, ty), COL.v);
    drawVector3(g, [0, 0], [tx, ty], COL.scaled, { headLength: 0.2, headWidth: 0.12 });
    addLabel(g, 'original', [1, -0.7], css(COL.muted), { fontSize: 34 });
    addLabel(g, 'shifted', [tx + 1, ty + 2.6], css(COL.v), { fontSize: 34 });
    addLabel(g, 'origin moved', [tx / 2 - 1.2, ty / 2 + 0.5], css(COL.scaled), { fontSize: 30 });
  },
});
