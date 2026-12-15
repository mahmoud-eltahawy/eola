import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline, drawSegments, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const RANGE = 8;
const LINES: readonly number[] = Array.from({ length: 2 * RANGE + 1 }, (_, i) => i - RANGE);
const SAMPLES: readonly number[] = Array.from({ length: 4 * RANGE + 1 }, (_, i) => (i - 2 * RANGE) * 0.5);

/** T(x, y) = (x + shift + bend·y², y): shift moves the origin, bend curves every horizontal line. */
const mapPt = (x: number, y: number, shift: number, bend: number): Pt => [x + shift + bend * y * y, y];

/** Fixed test vectors for T(u+v) vs T(u)+T(v). */
const U = [2, 1] as const;
const V = [1, 0.5] as const;

export default defineScene({
  id: 'ch03/nonlinear', title: 'هل هو خطي؟ · Is it linear?', duration: 10, camera: '2d',
  controls: [control('s', 'إزاحة الأصل', 0, -1, 1, 1), control('k', 'انحناء', 1, 0, 1, 0.25)],
  draw(g, { params: { s, k } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.25 });

    const segments: Pt[] = [];
    const first = SAMPLES[0] ?? 0;
    for (const c of LINES) {
      let prevV = mapPt(c, first, s, k);
      let prevH = mapPt(first, c, s, k);
      for (const v of SAMPLES) {
        const curV = mapPt(c, v, s, k);
        segments.push(prevV, curV);
        prevV = curV;
        const curH = mapPt(v, c, s, k);
        segments.push(prevH, curH);
        prevH = curH;
      }
    }
    drawSegments(g, segments, COL.gridMajorLine, { alpha: 0.9, background: true });

    // where the two axes went
    drawPolyline(g, SAMPLES.map((v) => mapPt(v, 0, s, k)), COL.x, { alpha: 0.75, background: true });
    drawPolyline(g, SAMPLES.map((v) => mapPt(0, v, s, k)), COL.y, { alpha: 0.75, background: true });

    const square: readonly Pt[] = ([[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]] as const).map(([x, y]) => mapPt(x, y, s, k));
    drawPolyline(g, square, COL.accent);

    // Linearity test: T(u+v) (solid) vs T(u)+T(v) (dashed parallelogram).
    const tu = mapPt(U[0], U[1], s, k);
    const tv = mapPt(V[0], V[1], s, k);
    const tuv = mapPt(U[0] + V[0], U[1] + V[1], s, k);
    const sum: Pt = [tu[0] + tv[0], tu[1] + tv[1]];
    drawVector3(g, [0, 0], tu, COL.x, { headLength: 0.22 });
    drawVector3(g, [0, 0], tv, COL.y, { headLength: 0.22 });
    drawPolyline(g, [tu, sum, tv], COL.muted, { dashed: true, alpha: 0.9 });
    drawPolyline(g, [[0, 0], sum], COL.scaled, { dashed: true, alpha: 0.9 });
    drawVector3(g, [0, 0], tuv, COL.accent, { headLength: 0.22 });
    addLabel(g, 'T(u)', [tu[0] + 0.3, tu[1] + 0.4], css(COL.x), { fontSize: 40 });
    addLabel(g, 'T(v)', [tv[0] + 0.3, tv[1] + 0.4], css(COL.y), { fontSize: 40 });
    addLabel(g, 'T(u)+T(v)', [Math.min(sum[0] + 0.3, 6.8), sum[1] - 0.5], css(COL.scaled), { fontSize: 36 });
    addLabel(g, 'T(u+v)', [tuv[0] + 0.3, tuv[1] + 0.4], css(COL.accent), { fontSize: 40 });
  },
});
