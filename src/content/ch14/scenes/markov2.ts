import { COL, css } from '~/core/colors';
import { applyMat, type Mat2 } from '~/core/math';
import { addLabel, drawInfiniteLine, drawPolyline, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const diamond = (p: Pt, r: number): readonly Pt[] => [
  [p[0] - r, p[1]], [p[0], p[1] + r], [p[0] + r, p[1]], [p[0], p[1] - r], [p[0] - r, p[1]],
];

/** Change the transition probabilities and watch the process settle. */
export default defineScene({
  id: 'ch14/markov2', title: 'جرّب بنفسك · Try a transition', duration: 10, camera: '2d',
  controls: [control('a', 'a', 0.9, 0, 1, 0.1), control('b', 'b', 0.2, 0, 1, 0.1)],
  draw(g, { params: { a, b } }) {
    drawInfiniteLine(g, [1, 0], [-1, 1], COL.muted, { alpha: 0.5 });
    drawVector3(g, [0, 0], [1, 0], COL.muted, { alpha: 0.35, headLength: 0.15 });
    drawVector3(g, [0, 0], [0, 1], COL.muted, { alpha: 0.35, headLength: 0.15 });
    const A: Mat2 = [a, b, 1 - a, 1 - b];
    const sum = b + (1 - a);
    if (sum > 0.05) {
      const fixed: Pt = [b / sum, (1 - a) / sum];
      drawVector3(g, [0, 0], fixed, COL.accent, { headLength: 0.2 });
      addLabel(g, 'الحالة المستقرة', [fixed[0] + 0.3, fixed[1] + 0.7], css(COL.accent), { fontSize: 32, scale: [2.8, 0.65] });
    }
    let p: Pt = [1, 0];
    for (let i = 0; i < 6; i++) {
      const next = applyMat(A, p[0], p[1]);
      drawPolyline(g, [p, [next[0], next[1]]], COL.v, { alpha: 0.7 });
      p = [next[0], next[1]];
      drawPolyline(g, diamond(p, 0.06), COL.v);
    }
    addLabel(g, `أعمدة a=${a}, b=${b}`, [-6.5, 6.4], css(COL.muted), { fontSize: 32, scale: [3, 0.65] });
  },
});
