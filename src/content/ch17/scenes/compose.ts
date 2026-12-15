import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const SQUARE: readonly Pt[] = [[0, 0], [2, 0], [2, 2], [0, 2], [0, 0]];

const rotate = (p: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
};
const translate = (p: Pt, t: readonly [number, number]): Pt => [p[0] + t[0], p[1] + t[1]];

export default defineScene({
  id: 'ch17/compose', title: 'The order of affine maps matters', duration: 9, camera: '2d',
  controls: [control('deg', 'rotation', 30, 0, 90, 15), control('tx', 'shift x', 2, 0, 3), control('ty', 'shift y', 1, 0, 3)],
  draw(g, { params: { deg, tx, ty } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.45 });
    drawPolyline(g, SQUARE, COL.muted, { alpha: 0.5 });
    const shift: readonly [number, number] = [tx, ty];
    const moveThenTurn = SQUARE.map((p) => rotate(translate(p, shift), deg));
    const turnThenMove = SQUARE.map((p) => translate(rotate(p, deg), shift));
    drawPolyline(g, moveThenTurn, COL.v);
    drawPolyline(g, turnThenMove, COL.scaled);
    addLabel(g, 'translate, then rotate', [-4.8, 6.2], css(COL.v), { fontSize: 32 });
    addLabel(g, 'rotate, then translate', [1.4, 6.2], css(COL.scaled), { fontSize: 32 });
    addLabel(g, 'same two maps, different result', [0, -6.4], css(COL.muted), { fontSize: 30 });
  },
});
