import { COL, css } from '~/core/colors';
import { mulMat, type Mat2 } from '~/core/math';
import { addLabel, addMatrixLabel } from '~/engine/draw';
import { defineScene } from '~/engine/scene';

const A: Mat2 = [1, 2, 0, 1];
const B: Mat2 = [0, 1, -1, 1];
const P = mulMat(B, A);
const f = (n: number): string => String(n);

/** Each entry of B·A is a row of B against a column of A. */
export default defineScene({
  id: 'ch11/matmul', title: 'صف في عمود · Row meets column', duration: 10, camera: '2d',
  draw(g, { t }) {
    const o = { rowHeight: 0.8, cellW: 110, fontSize: 52 } as const;
    addMatrixLabel(g, [[f(B[0]), f(B[1])], [f(B[2]), f(B[3])]], [-5.6, 3.2], css(COL.x), o);
    addLabel(g, 'B', [-4.2, 4.6], css(COL.x), { fontSize: 44, scale: [0.8, 0.5] });
    addMatrixLabel(g, [[f(A[0]), f(A[1])], [f(A[2]), f(A[3])]], [-2.4, 3.2], css(COL.y), o);
    addLabel(g, 'A', [-1, 4.6], css(COL.y), { fontSize: 44, scale: [0.8, 0.5] });
    addLabel(g, '=', [0.2, 3.2], css(COL.muted), { fontSize: 64, scale: [0.6, 0.5] });
    const entries: readonly (readonly [number, number])[] = [[P[0], P[1]], [P[2], P[3]]];
    addMatrixLabel(g, entries.map((r) => r.map(f)), [2.4, 3.2], css(COL.v), o);
    addLabel(g, 'B·A', [3.8, 4.6], css(COL.v), { fontSize: 44, scale: [1, 0.5] });

    const steps: readonly (readonly [string, string])[] = [
      [`(${f(B[0])}, ${f(B[1])}) · (${f(A[0])}, ${f(A[2])}) = ${f(P[0])}`, 'P₁₁'],
      [`(${f(B[0])}, ${f(B[1])}) · (${f(A[1])}, ${f(A[3])}) = ${f(P[1])}`, 'P₁₂'],
      [`(${f(B[2])}, ${f(B[3])}) · (${f(A[0])}, ${f(A[2])}) = ${f(P[2])}`, 'P₂₁'],
      [`(${f(B[2])}, ${f(B[3])}) · (${f(A[1])}, ${f(A[3])}) = ${f(P[3])}`, 'P₂₂'],
    ];
    steps.forEach(([text, name], i) => {
      if (t > 1 + i * 1.6) addLabel(g, `${name} = ${text}`, [-2.4, -1.5 - i * 1.1], css(COL.muted), { fontSize: 34, scale: [5, 0.7] });
    });
  },
});
