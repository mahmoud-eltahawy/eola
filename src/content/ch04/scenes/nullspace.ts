import { COL, css } from '~/core/colors';
import { applyMat, det, morphKeys, type Mat2 } from '~/core/math';
import { addLabel, drawInfiniteLine, drawTransformedGrid, drawPolyline } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const KEYS: readonly Mat2[] = [[1, 0, 0, 1], [1, 1, 1, 1], [1, 2, 2, 4]];
const diamond = (p: Pt, r: number): readonly Pt[] => [
  [p[0] - r, p[1]], [p[0], p[1] + r], [p[0] + r, p[1]], [p[0], p[1] - r], [p[0] - r, p[1]],
];

/** Vectors sent to zero: as det → 0 a whole direction is crushed onto the origin. */
export default defineScene({
  id: 'ch04/nullspace', title: 'فضاء العدم · Null space', duration: 10, camera: '2d',
  draw(g, { t }) {
    const m = morphKeys(KEYS, t);
    const [a, b, c, d] = m;
    drawTransformedGrid(g, m);
    const [kx, ky] = Math.hypot(a, b) > 1e-6 ? [b, -a] : [d, -c];
    const len = Math.hypot(kx, ky) === 0 ? 1 : Math.hypot(kx, ky);
    drawInfiniteLine(g, [0, 0], [kx, ky], COL.text, { dashed: true, alpha: 0.3 });
    for (const sign of [1, -1]) {
      const p: Pt = [(2.5 * sign * kx) / len, (2.5 * sign * ky) / len];
      const img: Pt = applyMat(m, p[0], p[1]);
      drawPolyline(g, diamond(p, 0.12), COL.text, { alpha: 0.8 });
      drawPolyline(g, [p, img], COL.y, { alpha: 0.9 });
      drawPolyline(g, diamond(img, 0.1), COL.y);
    }
    addLabel(g, `det = ${det(m).toFixed(2)}`, [3.8, 6.4], css(COL.muted), { fontSize: 38, scale: [2.4, 0.6] });
    if (Math.abs(det(m)) < 0.05) addLabel(g, 'فضاء العدم: خط كامل', [-5.2, -6.5], css(COL.y), { fontSize: 38, scale: [4.6, 0.8] });
  },
});
