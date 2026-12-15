import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const P: readonly Pt[] = [[-4, -3], [-2, 4], [2, -4], [4, 3]];

const bez = (t: number): Pt => {
  const s = 1 - t;
  return [
    s * s * s * (P[0]?.[0] ?? 0) + 3 * s * s * t * (P[1]?.[0] ?? 0) + 3 * s * t * t * (P[2]?.[0] ?? 0) + t * t * t * (P[3]?.[0] ?? 0),
    s * s * s * (P[0]?.[1] ?? 0) + 3 * s * s * t * (P[1]?.[1] ?? 0) + 3 * s * t * t * (P[2]?.[1] ?? 0) + t * t * t * (P[3]?.[1] ?? 0),
  ];
};

const derivative = (t: number): Pt => {
  const s = 1 - t;
  return [
    3 * (s * s * ((P[1]?.[0] ?? 0) - (P[0]?.[0] ?? 0)) + 2 * s * t * ((P[2]?.[0] ?? 0) - (P[1]?.[0] ?? 0)) + t * t * ((P[3]?.[0] ?? 0) - (P[2]?.[0] ?? 0))),
    3 * (s * s * ((P[1]?.[1] ?? 0) - (P[0]?.[1] ?? 0)) + 2 * s * t * ((P[2]?.[1] ?? 0) - (P[1]?.[1] ?? 0)) + t * t * ((P[3]?.[1] ?? 0) - (P[2]?.[1] ?? 0))),
  ];
};

export default defineScene({
  id: 'ch22/derivative', title: 'Tangent and normal from derivatives', duration: 8, camera: '2d',
  controls: [control('t', 't', 0.4, 0, 1, 0.05)],
  draw(g, { params: { t } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.4 });
    const curve: Pt[] = [];
    for (let i = 0; i <= 60; i += 1) curve.push(bez(i / 60));
    drawPolyline(g, curve, COL.v, { thickness: 3 });
    const p = bez(t);
    const d = derivative(t);
    const len = Math.hypot(d[0], d[1]) || 1;
    const tan: Pt = [d[0] / len, d[1] / len];
    drawVector3(g, p, [tan[0] * 2.2, tan[1] * 2.2], COL.x, { headLength: 0.18, headWidth: 0.1 });
    drawVector3(g, p, [-tan[1] * 1.5, tan[0] * 1.5], COL.y, { headLength: 0.18, headWidth: 0.1 });
    addLabel(g, "S′(t) tangent", [p[0] + tan[0] * 2.2 + 0.2, p[1] + tan[1] * 2.2 + 0.2], css(COL.x), { fontSize: 28 });
    addLabel(g, 'normal', [p[0] - tan[1] * 1.5 + 0.2, p[1] + tan[0] * 1.5 + 0.2], css(COL.y), { fontSize: 28 });
  },
});
