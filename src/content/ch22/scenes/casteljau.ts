import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline, drawSegments } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const P: readonly Pt[] = [[-4, -3], [-2, 4], [2, -4], [4, 3]];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

export default defineScene({
  id: 'ch22/casteljau', title: 'de Casteljau', duration: 8, camera: '2d',
  controls: [control('t', 't', 0.4, 0, 1, 0.05)],
  draw(g, { params: { t } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.4 });
    drawPolyline(g, P, COL.muted, { alpha: 0.4 });
    const curve: Pt[] = [];
    for (let i = 0; i <= 60; i += 1) {
      const s = i / 60;
      const a = lerp(P[0] ?? [0, 0], P[1] ?? [0, 0], s);
      const b = lerp(P[1] ?? [0, 0], P[2] ?? [0, 0], s);
      const c = lerp(P[2] ?? [0, 0], P[3] ?? [0, 0], s);
      curve.push(lerp(lerp(a, b, s), lerp(b, c, s), s));
    }
    drawPolyline(g, curve, COL.v, { alpha: 0.35 });
    const q0 = lerp(P[0] ?? [0, 0], P[1] ?? [0, 0], t);
    const q1 = lerp(P[1] ?? [0, 0], P[2] ?? [0, 0], t);
    const q2 = lerp(P[2] ?? [0, 0], P[3] ?? [0, 0], t);
    const r0 = lerp(q0, q1, t);
    const r1 = lerp(q1, q2, t);
    const s = lerp(r0, r1, t);
    drawSegments(g, [q0, q1, q1, q2], COL.x, { thickness: 2 });
    drawSegments(g, [r0, r1], COL.y, { thickness: 2 });
    drawSegments(g, [[s[0] - 0.2, s[1]], [s[0] + 0.2, s[1]], [s[0], s[1] - 0.2], [s[0], s[1] + 0.2]], COL.accent, { thickness: 3 });
    addLabel(g, 'level 1', [q1[0] + 0.3, q1[1] + 0.3], css(COL.x), { fontSize: 28 });
    addLabel(g, 'level 2', [r0[0] - 1.2, r0[1] + 0.4], css(COL.y), { fontSize: 28 });
    addLabel(g, 'B(t)', [s[0] + 0.3, s[1] + 0.4], css(COL.accent), { fontSize: 30 });
  },
});
