import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

/** Cramer: x₁ = det(b, a₂)/det(a₁, a₂), x₂ = det(a₁, b)/det(a₁, a₂). */
export default defineScene({
  id: 'ch09/cramer', title: 'قاعدة كرامر · Cramer’s rule', duration: 10, camera: '2d',
  controls: [
    control('a', 'a', 2), control('b', 'b', 1), control('c', 'c', 1), control('d', 'd', 2),
    control('x', 'bx', 4, -7, 7, 1), control('y', 'by', 6, -7, 7, 1),
  ],
  draw(g, { params: { a, b, c, d, x, y } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.3 });
    const a1: Pt = [a, c];
    const a2: Pt = [b, d];
    const target: Pt = [x, y];
    const detA = a * d - b * c;
    drawPolyline(g, [[0, 0], a1, [a1[0] + a2[0], a1[1] + a2[1]], a2, [0, 0]], COL.accent, { alpha: 0.9 });
    drawVector3(g, [0, 0], a1, COL.x, { headLength: 0.22 });
    drawVector3(g, [0, 0], a2, COL.y, { headLength: 0.22 });
    drawVector3(g, [0, 0], target, COL.v, { headLength: 0.22 });
    if (Math.abs(detA) > 0.01) {
      const x1 = (x * d - y * b) / detA;
      const x2 = (a * y - c * x) / detA;
      // The parallelogram sides can leave the ±8 box at extreme coefficients: draw them only while visible.
      const inside = (p: Pt): boolean => Math.abs(p[0]) <= 7.6 && Math.abs(p[1]) <= 7.6;
      const e1: Pt = [a1[0] * x1, a1[1] * x1];
      const e2: Pt = [e1[0] + a2[0] * x2, e1[1] + a2[1] * x2];
      if (inside(e1) && inside(e2)) {
        drawVector3(g, [0, 0], e1, COL.x, { alpha: 0.45, headLength: 0.16 });
        drawVector3(g, e1, [a2[0] * x2, a2[1] * x2], COL.y, { alpha: 0.45, headLength: 0.16 });
      }
      addLabel(g, `x₁ = ${x1.toFixed(2)}`, [-6.5, 6.4], css(COL.x), { fontSize: 34, scale: [2.2, 0.6] });
      addLabel(g, `x₂ = ${x2.toFixed(2)}`, [-6.5, 5.5], css(COL.y), { fontSize: 34, scale: [2.2, 0.6] });
    } else {
      addLabel(g, 'det = 0: no unique solution', [-6.5, 6.4], css(COL.y), { fontSize: 32, scale: [3, 0.6] });
    }
    addLabel(g, `det = ${detA.toFixed(1)}`, [3.6, 6.4], css(COL.muted), { fontSize: 32, scale: [2.2, 0.55] });
  },
});
