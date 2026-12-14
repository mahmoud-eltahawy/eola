import { COL, css } from '~/core/colors';
import { morphKeys, type Mat2 } from '~/core/math';
import { addMatrixLabel, drawTransformedGrid, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';

/** identity → rotate 90° → shear → stretch → reflect → identity */
const KEYS: readonly Mat2[] = [[1, 0, 0, 1], [0, -1, 1, 0], [1, 1, 0, 1], [2, 0, 0, 0.5], [0, 1, 1, 0], [1, 0, 0, 1]];
const f = (n: number): string => n.toFixed(1);

export default defineScene({
  id: 'ch03/matrix', title: 'التحويل الخطي · Linear transformation', duration: 15, camera: '2d',
  draw(g, { t }) {
    const m = morphKeys(KEYS, t);
    const [a, b, c, d] = m;
    drawTransformedGrid(g, m);
    drawVector3(g, [0, 0], [a, c], COL.x, { headLength: 0.3 });
    drawVector3(g, [0, 0], [b, d], COL.y, { headLength: 0.3 });
    addMatrixLabel(g, [[f(a), f(b)], [f(c), f(d)]], [0, 6.3], css(COL.v), { rowHeight: 0.85 });
  },
});
