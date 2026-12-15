import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const V: Pt = [2, 1];
const W: Pt = [-1, 1];
const DET = V[0] * W[1] - V[1] * W[0];

/** The same point has different coordinates in a different basis: p = a·v + b·w. */
export default defineScene({
  id: 'ch10/changebasis', title: 'نفس المتجه بلغة أخرى · Another basis', duration: 10, camera: '2d',
  controls: [control('x', 'x', 1, -4, 4, 1), control('y', 'y', 2, -4, 4, 1)],
  draw(g, { params: { x, y } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.3 });
    drawVector3(g, [0, 0], V, COL.x, { headLength: 0.22, alpha: 0.8 });
    drawVector3(g, [0, 0], W, COL.y, { headLength: 0.22, alpha: 0.8 });
    addLabel(g, 'v', [V[0] + 0.3, V[1] + 0.4], css(COL.x));
    addLabel(g, 'w', [W[0] - 0.4, W[1] + 0.4], css(COL.y));
    const a = (x * W[1] - y * W[0]) / DET;
    const b = (V[0] * y - V[1] * x) / DET;
    drawVector3(g, [0, 0], [V[0] * a, V[1] * a], COL.x, { alpha: 0.4, headLength: 0.16 });
    drawVector3(g, [V[0] * a, V[1] * a], [W[0] * b, W[1] * b], COL.y, { alpha: 0.4, headLength: 0.16 });
    drawPolyline(g, [[0, W[1] * b], [x, y]], COL.muted, { dashed: true, alpha: 0.5 });
    drawVector3(g, [0, 0], [x, y], COL.v, { headLength: 0.22 });
    addLabel(g, `p = (${x}, ${y})`, [-6.6, 6.4], css(COL.v), { fontSize: 34, scale: [2.8, 0.6] });
    addLabel(g, `[p] = (${a.toFixed(2)}, ${b.toFixed(2)})`, [-6.6, 5.5], css(COL.accent), { fontSize: 34, scale: [3.2, 0.6] });
  },
});
