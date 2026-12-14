import { COL, css } from '~/core/colors';
import { applyMat, det, morphKeys, type Mat2 } from '~/core/math';
import { addLabel, addMatrixLabel, drawInfiniteLine, drawPolyline, drawTransformedGrid } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

/** identity → stretched (det 1.75) → collapsed (det 0) → reflected (det −1) */
const KEYS: readonly Mat2[] = [[1, 0, 0, 1], [1.5, 1, 0.5, 1.5], [1, 2, 0.5, 1], [0, 1, 1, 0]];
const f = (n: number): string => n.toFixed(1);

/** Direction whose image shrinks to zero as the determinant does (the kernel when det = 0). */
const crushDir = (m: Mat2): Pt => {
  const [a, b, c, d] = m;
  return Math.hypot(a, b) > 1e-6 ? [b, -a] : [d, -c];
};

const diamond = (p: Pt, r: number): readonly Pt[] => [
  [p[0] - r, p[1]], [p[0], p[1] + r], [p[0] + r, p[1]], [p[0], p[1] - r], [p[0] - r, p[1]],
];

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

    // Points on the collapsing direction slide toward the origin as det → 0.
    const kd = crushDir(m);
    const kdLen = Math.hypot(kd[0], kd[1]);
    const len = kdLen === 0 ? 1 : kdLen;
    drawInfiniteLine(g, [0, 0], kd, COL.text, { dashed: true, alpha: 0.3 });
    for (const sign of [1, -1]) {
      const p: Pt = [(2 * sign * kd[0]) / len, (2 * sign * kd[1]) / len];
      const img: Pt = applyMat(m, p[0], p[1]);
      drawPolyline(g, diamond(p, 0.12), COL.text, { alpha: 0.8 });
      drawPolyline(g, [p, img], COL.y, { alpha: 0.9 });
      drawPolyline(g, diamond(img, 0.1), COL.y);
    }
  },
});
