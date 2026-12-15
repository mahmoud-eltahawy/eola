import { COL, css } from '~/core/colors';
import { clamp } from '~/core/math';
import { addLabel, drawGrid, drawPolyline } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const A = [-3, -2] as const;
const B = [3, -2] as const;
const C = [0, 3] as const;
const TRI: readonly Pt[] = [A, B, C, A];
const area = (X: Pt, Y: Pt, Z: Pt): number =>
  Math.abs((Y[0] - X[0]) * (Z[1] - X[1]) - (Y[1] - X[1]) * (Z[0] - X[0])) / 2;

export default defineScene({
  id: 'ch19/baryarea', title: 'The weights are area ratios', duration: 8, camera: '2d',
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
    const whole = area(A, B, C);
    drawPolyline(g, [P, B, C, P], COL.x, { alpha: 0.25 });
    drawPolyline(g, [P, C, A, P], COL.y, { alpha: 0.25 });
    drawPolyline(g, [P, A, B, P], COL.accent, { alpha: 0.25 });
    drawPolyline(g, TRI, COL.muted, { alpha: 0.8 });
    addLabel(g, `α = ${(area(P, B, C) / whole).toFixed(2)}`, [-4.4, 5.6], css(COL.x), { fontSize: 30 });
    addLabel(g, `β = ${(area(P, C, A) / whole).toFixed(2)}`, [-1.2, 5.6], css(COL.y), { fontSize: 30 });
    addLabel(g, `γ = ${(area(P, A, B) / whole).toFixed(2)}`, [2, 5.6], css(COL.accent), { fontSize: 30 });
  },
});
