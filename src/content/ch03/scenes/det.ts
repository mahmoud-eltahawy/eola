import { COL, css } from '~/core/colors';
import { det, morphKeys, type Mat2 } from '~/core/math';
import { addLabel, addMatrixLabel, drawPolyline, drawTransformedGrid } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

/** identity → stretched (det 1.75) → collapsed (det 0) → reflected (det −1) */
const KEYS: readonly Mat2[] = [[1, 0, 0, 1], [1.5, 1, 0.5, 1.5], [1, 2, 0.5, 1], [0, 1, 1, 0]];
const f = (n: number): string => n.toFixed(1);

export default defineScene({
  id: 'ch03/det', title: 'المحدد · Determinant', duration: 9.5, camera: '2d',
  draw(g, { t }) {
    const m = morphKeys(KEYS, t);
    const [a, b, c, d] = m;
    drawTransformedGrid(g, m);
    const P = (x: number, y: number): Pt => [a * x + b * y, c * x + d * y];
    drawPolyline(g, [P(0, 0), P(1, 0), P(1, 1), P(0, 1), P(0, 0)], COL.v);
    addLabel(g, `det = ${det(m).toFixed(2)}`, [3.2, 6.3], css(COL.v), { fontSize: 52, scale: [3, 0.75] });
    addMatrixLabel(g, [[f(a), f(b)], [f(c), f(d)]], [-3.2, 6.3], css(COL.v), { rowHeight: 0.8 });
  },
});
