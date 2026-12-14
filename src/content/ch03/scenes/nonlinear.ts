import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline, drawSegments, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const RANGE = 8;
const LINES: readonly number[] = Array.from({ length: 2 * RANGE + 1 }, (_, i) => i - RANGE);
const SAMPLES: readonly number[] = Array.from({ length: 4 * RANGE + 1 }, (_, i) => (i - 2 * RANGE) * 0.5);

/** T(x, y) = (x + shift + bend·y², y): shift moves the origin, bend curves every horizontal line. */
const mapPt = (x: number, y: number, shift: number, bend: number): Pt => [x + shift + bend * y * y, y];

export default defineScene({
  id: 'ch03/nonlinear', title: 'هل هو خطي؟ · Is it linear?', duration: 10, camera: '2d',
  controls: [control('s', 'إزاحة الأصل', 0, -1, 1, 1), control('k', 'انحناء', 1, 0, 1, 0.25)],
  task: { goal: ({ s, k }) => s === 0 && k === 0 },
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
    drawSegments(g, segments, COL.gridMajorLine, { alpha: 0.9 });

    // where the two axes went
    drawPolyline(g, SAMPLES.map((v) => mapPt(v, 0, s, k)), COL.x, { alpha: 0.75 });
    drawPolyline(g, SAMPLES.map((v) => mapPt(0, v, s, k)), COL.y, { alpha: 0.75 });

    const square: readonly Pt[] = ([[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]] as const).map(([x, y]) => mapPt(x, y, s, k));
    drawPolyline(g, square, COL.accent);

    const ix = mapPt(1, 0, s, k);
    const jy = mapPt(0, 1, s, k);
    drawVector3(g, [0, 0], ix, COL.x, { headLength: 0.22 });
    drawVector3(g, [0, 0], jy, COL.y, { headLength: 0.22 });
    addLabel(g, 'T(î)', [ix[0] + 0.3, ix[1] + 0.4], css(COL.x), { fontSize: 40 });
    addLabel(g, 'T(ĵ)', [jy[0] + 0.3, jy[1] + 0.4], css(COL.y), { fontSize: 40 });
  },
});
