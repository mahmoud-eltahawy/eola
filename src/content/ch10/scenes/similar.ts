import { COL, css } from '~/core/colors';
import { mulMat, type Mat2 } from '~/core/math';
import { addLabel, addMatrixLabel, drawInfiniteLine, drawTransformedGrid, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';

const A: Mat2 = [1, 1, 0, 1.5];
const P: Mat2 = [2, -1, 1, 1];
const PINV: Mat2 = [1 / 3, 1 / 3, -1 / 3, 2 / 3];
const AP = mulMat(PINV, mulMat(A, P));
const f = (n: number): string => (Math.round(n * 100) / 100).toString();

/** The same physical motion, written in two languages: A in standard coordinates, A′ = P⁻¹AP in {v, w}. */
export default defineScene({
  id: 'ch10/similar', title: 'نفس التحويل بلغة أخرى · Similar matrices', duration: 11, camera: '2d',
  draw(g, { t }) {
    drawTransformedGrid(g, A, 8);
    drawInfiniteLine(g, [0, 0], [P[0], P[2]], COL.x, { alpha: 0.35, dashed: true });
    drawInfiniteLine(g, [0, 0], [P[1], P[3]], COL.y, { alpha: 0.35, dashed: true });
    drawVector3(g, [0, 0], [P[0], P[2]], COL.x, { alpha: 0.7, headLength: 0.2 });
    drawVector3(g, [0, 0], [P[1], P[3]], COL.y, { alpha: 0.7, headLength: 0.2 });
    const o = { rowHeight: 0.65 } as const;
    addMatrixLabel(g, [[f(A[0]), f(A[1])], [f(A[2]), f(A[3])]], [-6.2, 6.4], css(COL.accent), o);
    addLabel(g, 'A', [-5, 6.4], css(COL.accent), { fontSize: 42, scale: [0.8, 0.5] });
    if (t > 3) {
      addMatrixLabel(g, [[f(AP[0]), f(AP[1])], [f(AP[2]), f(AP[3])]], [3.4, 6.4], css(COL.v), o);
      addLabel(g, 'A′', [4.8, 6.4], css(COL.v), { fontSize: 42, scale: [0.8, 0.5] });
    }
    addLabel(g, 'نفس الحركة، إحداثيات مختلفة', [-1.5, -6.6], css(COL.muted), { fontSize: 34, scale: [4, 0.6] });
  },
});
