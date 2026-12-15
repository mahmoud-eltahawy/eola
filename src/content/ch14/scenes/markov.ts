import { COL, css } from '~/core/colors';
import { applyMat, type Mat2 } from '~/core/math';
import { addLabel, drawInfiniteLine, drawPolyline, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

/** Columns sum to 1: a distribution stays a distribution. */
const A: Mat2 = [0.8, 0.3, 0.2, 0.7];
const FIXED: Pt = [0.6, 0.4];
const diamond = (p: Pt, r: number): readonly Pt[] => [
  [p[0] - r, p[1]], [p[0], p[1] + r], [p[0] + r, p[1]], [p[0], p[1] - r], [p[0] - r, p[1]],
];

/** Repeated multiplication pulls every state toward the steady state (the λ = 1 eigenvector). */
export default defineScene({
  id: 'ch14/markov', title: 'العملية المتكررة · Repeated process', duration: 12, camera: '2d',
  draw(g, { t }) {
    drawInfiniteLine(g, [1, 0], [-1, 1], COL.muted, { alpha: 0.5 });
    drawVector3(g, [0, 0], [1, 0], COL.muted, { alpha: 0.35, headLength: 0.15 });
    drawVector3(g, [0, 0], [0, 1], COL.muted, { alpha: 0.35, headLength: 0.15 });
    drawVector3(g, [0, 0], FIXED, COL.accent, { headLength: 0.2 });
    addLabel(g, 'الحالة المستقرة', [FIXED[0] + 0.3, FIXED[1] + 0.7], css(COL.accent), { fontSize: 34, scale: [2.8, 0.65] });

    const steps = 8;
    const phase = Math.min(steps, Math.floor(t / 1.1));
    let p: Pt = [1, 0];
    drawPolyline(g, diamond(p, 0.06), COL.v);
    for (let i = 0; i < phase; i++) {
      const next = applyMat(A, p[0], p[1]);
      drawPolyline(g, [p, [next[0], next[1]]], COL.v, { alpha: 0.7 });
      p = [next[0], next[1]];
      drawPolyline(g, diamond(p, 0.06), COL.v);
    }
    addLabel(g, `A^${phase} · v`, [p[0] + 0.3, p[1] - 0.5], css(COL.v), { fontSize: 36, scale: [2, 0.6] });
  },
});
