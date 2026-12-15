import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

/** For A = [[3,1],[0,2]]: det(A − λI) = λ² − 5λ + 6, whose roots 2 and 3 are the eigenvalues. */
const f = (lambda: number): number => lambda * lambda - 5 * lambda + 6;
const diamond = (p: Pt, r: number): readonly Pt[] => [
  [p[0] - r, p[1]], [p[0], p[1] + r], [p[0] + r, p[1]], [p[0], p[1] - r], [p[0] - r, p[1]],
];

export default defineScene({
  id: 'ch06/eigencalc', title: 'حل المعادلة المميزة · Characteristic equation', duration: 11, camera: '2d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xy', alpha: 0.3 });
    const pts: Pt[] = [];
    let prev = f(-1.2);
    for (let l = -1.2; l <= 7.2; l += 0.05) {
      const cur = f(l);
      if (Math.abs(prev) <= 8 && Math.abs(cur) <= 8) pts.push([l, prev], [l, cur]);
      prev = cur;
    }
    drawPolyline(g, pts, COL.accent, { alpha: 0.9 });
    const show = 2 * Math.min(1, t / 4);
    for (const root of [2, 3]) {
      drawPolyline(g, diamond([root, 0], 0.14 * show), COL.v);
      addLabel(g, String(root), [root, -0.6], css(COL.v), { fontSize: 44 });
    }
    addLabel(g, 'λ² − 5λ + 6', [-6.6, 6.4], css(COL.accent), { fontSize: 40, scale: [2.8, 0.7] });
    addLabel(g, 'λ', [6.9, -0.5], css(COL.muted), { fontSize: 36 });
  },
});
