import { COL, css } from '~/core/colors';
import { det, morphKeys, type Mat2 } from '~/core/math';
import { addLabel, drawInfiniteLine, drawTransformedGrid, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';

/** identity → columns nearly parallel (det → 0): the plane is squashed onto a line. */
const KEYS: readonly Mat2[] = [[1, 0, 0, 1], [1, 1.2, 0.5, 0.6], [1, 2, 0.5, 1]];
const TARGET = [2, 2] as const;

export default defineScene({
  id: 'ch04/nosolution', title: 'عندما لا يوجد حل · No solution', duration: 10, camera: '2d',
  draw(g, { t }) {
    const m = morphKeys(KEYS, t);
    const [a, b, c, d] = m;
    drawTransformedGrid(g, m);
    drawVector3(g, [0, 0], [a, c], COL.x, { headLength: 0.25 });
    drawVector3(g, [0, 0], [b, d], COL.y, { headLength: 0.25 });
    drawVector3(g, [0, 0], TARGET, COL.v, { headLength: 0.25 });

    // as det → 0 the image shrinks to the line spanned by the first column
    const collapse = Math.max(0, 1 - Math.abs(det(m)));
    if (collapse > 0) drawInfiniteLine(g, [0, 0], [a, c], COL.muted, { dashed: true, alpha: collapse * 0.9 });
    addLabel(g, `det = ${det(m).toFixed(2)}`, [3.8, 6.4], css(COL.muted), { fontSize: 38, scale: [2.4, 0.6] });
    addLabel(g, 'الهدف', [TARGET[0] + 0.5, TARGET[1] + 0.4], css(COL.v), { fontSize: 38 });
    if (collapse > 0.9) addLabel(g, 'الهدف خارج المدى: لا حل', [-5.2, -6.5], css(COL.y), { fontSize: 38, scale: [5, 0.8] });
  },
});
