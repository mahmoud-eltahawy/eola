import { COL, css } from '~/core/colors';
import { lerp, progress } from '~/core/math';
import { addLabel, drawGrid, drawInfiniteLine, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const C1: Pt = [2, 1];

/** Rank can never exceed the smaller dimension: three columns in the plane are at most rank 2. */
export default defineScene({
  id: 'ch08/rankns', title: 'الرتبة · Rank of a non-square matrix', duration: 10, camera: '2d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xy', alpha: 0.3 });
    const k = Math.max(0, Math.min(1, progress(t, 2, 5)));
    const c2: Pt = [lerp(1, 0.5 * C1[0], k), lerp(3, 0.5 * C1[1], k)];
    const c3: Pt = [lerp(-1, -0.5 * C1[0], k), lerp(1, -0.5 * C1[1], k)];
    const cross = (p: Pt, q: Pt): number => p[0] * q[1] - p[1] * q[0];
    const rank = Math.abs(cross(C1, c2)) > 0.05 || Math.abs(cross(C1, c3)) > 0.05 ? 2 : 1;
    if (rank === 1) drawInfiniteLine(g, [0, 0], C1, COL.v, { dashed: true, alpha: 0.6 });
    drawVector3(g, [0, 0], C1, COL.x, { headLength: 0.25 });
    drawVector3(g, [0, 0], c2, COL.y, { headLength: 0.25 });
    drawVector3(g, [0, 0], c3, COL.scaled, { headLength: 0.25 });
    addLabel(g, `rank = ${rank}`, [-6.6, 6.4], css(COL.accent), { fontSize: 42, scale: [2.4, 0.65] });
  },
});
