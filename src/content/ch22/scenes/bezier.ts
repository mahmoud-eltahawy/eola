import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline, drawSegments } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const P: readonly Pt[] = [[-4, -3], [-2, 4], [2, -4], [4, 3]];

const bez = (t: number): Pt => {
  const s = 1 - t;
  const w = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t] as const;
  return [
    w[0] * (P[0]?.[0] ?? 0) + w[1] * (P[1]?.[0] ?? 0) + w[2] * (P[2]?.[0] ?? 0) + w[3] * (P[3]?.[0] ?? 0),
    w[0] * (P[0]?.[1] ?? 0) + w[1] * (P[1]?.[1] ?? 0) + w[2] * (P[2]?.[1] ?? 0) + w[3] * (P[3]?.[1] ?? 0),
  ];
};

export default defineScene({
  id: 'ch22/bezier', title: 'A cubic Bézier curve', duration: 8, camera: '2d',
  controls: [control('t', 't', 0.4, 0, 1, 0.05)],
  draw(g, { params: { t } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.4 });
    drawPolyline(g, P, COL.muted, { dashed: true, alpha: 0.6 });
    const curve: Pt[] = [];
    for (let i = 0; i <= 60; i += 1) curve.push(bez(i / 60));
    drawPolyline(g, curve, COL.v, { thickness: 3 });
    const point = bez(t);
    for (const [i, p] of P.entries()) {
      addLabel(g, `P${i}`, [p[0] + 0.3, p[1] + 0.3], css(COL.muted), { fontSize: 30 });
    }
    drawSegments(g, [[point[0] - 0.2, point[1]], [point[0] + 0.2, point[1]], [point[0], point[1] - 0.2], [point[0], point[1] + 0.2]], COL.accent, { thickness: 3 });
    addLabel(g, 'B(t)', [point[0] + 0.3, point[1] + 0.4], css(COL.accent), { fontSize: 30 });
    addLabel(g, 'weights: (1−t)³, 3(1−t)²t, 3(1−t)t², t³', [-4.8, 5.6], css(COL.muted), { fontSize: 26 });
  },
});
