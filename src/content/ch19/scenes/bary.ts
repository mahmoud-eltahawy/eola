import { COL, css } from '~/core/colors';
import { clamp } from '~/core/math';
import { addLabel, drawGrid, drawPolyline, drawSegments } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const A = [-3, -2] as const;
const B = [3, -2] as const;
const C = [0, 3] as const;
const TRI: readonly Pt[] = [A, B, C, A];

export default defineScene({
  id: 'ch19/bary', title: 'Weights that sum to one', duration: 8, camera: '2d',
  controls: [control('b', 'weight β', 0.3, 0, 1, 0.05), control('g', 'weight γ', 0.3, 0, 1, 0.05)],
  draw(g, { params: { b, g: gRaw } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.4 });
    const beta = clamp(b, 0, 1);
    const gamma = clamp(gRaw, 0, 1 - beta);
    const alpha = 1 - beta - gamma;
    const P: Pt = [
      alpha * A[0] + beta * B[0] + gamma * C[0],
      alpha * A[1] + beta * B[1] + gamma * C[1],
    ];
    drawPolyline(g, TRI, COL.muted, { alpha: 0.8 });
    drawSegments(g, [P, A, P, B, P, C], COL.muted, { alpha: 0.35, dashed: true });
    drawSegments(g, [[P[0] - 0.2, P[1]], [P[0] + 0.2, P[1]], [P[0], P[1] - 0.2], [P[0], P[1] + 0.2]], COL.v, { thickness: 3 });
    addLabel(g, 'A', [A[0] - 0.4, A[1] - 0.4], css(COL.x), { fontSize: 34 });
    addLabel(g, 'B', [B[0] + 0.4, B[1] - 0.4], css(COL.y), { fontSize: 34 });
    addLabel(g, 'C', [C[0] + 0.4, C[1] + 0.4], css(COL.accent), { fontSize: 34 });
    addLabel(g, `α = ${alpha.toFixed(2)}, β = ${beta.toFixed(2)}, γ = ${gamma.toFixed(2)}`, [-4.2, 5.6], css(COL.v), { fontSize: 30 });
  },
});
