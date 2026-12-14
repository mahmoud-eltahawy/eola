import { COL, css } from '~/core/colors';
import { easeOutCubic, progress } from '~/core/math';
import { addLabel, drawInfiniteLine, drawSegments, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const TICKS: readonly number[] = Array.from({ length: 15 }, (_, k) => k - 7).filter((i) => i !== 0);
const TICK_SEGMENTS: readonly Pt[] = TICKS.flatMap((i): Pt[] => [[i, -0.1], [i, 0.1]]);

/** The walk: a displacement of 2, then 5 from its tip; the direct displacement is 7. */
const WALK_Y = 0.7;
const SUM_Y = 1.7;

export default defineScene({
  id: 'ch01/numberLine', title: 'المتجه كإزاحة · Displacement', duration: 9, camera: '2d',
  draw(g, { t }) {
    drawInfiniteLine(g, [0, 0, 0], [1, 0, 0], COL.text, { thickness: 1.5, alpha: 0.7 });
    drawSegments(g, TICK_SEGMENTS, COL.muted, { alpha: 0.6 });
    for (const i of TICKS) addLabel(g, String(i), [i, -0.45], css(COL.muted), { fontSize: 32 });

    // step 1: 0 -> 2, then step 2: 2 -> 7 (head to tail)
    const p1 = easeOutCubic(progress(t, 1.2, 1.2));
    const p2 = easeOutCubic(progress(t, 3.0, 1.4));
    // the direct displacement 0 -> 7
    const p3 = easeOutCubic(progress(t, 5.0, 1.2));

    const arrow = { headLength: 0.2, headWidth: 0.1 } as const;
    if (p1 > 0) drawVector3(g, [0, WALK_Y], [2 * p1, 0], COL.v, arrow);
    if (p2 > 0) drawVector3(g, [2, WALK_Y], [5 * p2, 0], COL.scaled, arrow);
    if (p3 > 0) drawVector3(g, [0, SUM_Y], [7 * p3, 0], COL.sum, arrow);

    if (t > 2.2) addLabel(g, '2', [1, WALK_Y + 0.55], css(COL.v), { fontSize: 40 });
    if (t > 4) addLabel(g, '5', [4.5, WALK_Y + 0.55], css(COL.scaled), { fontSize: 40 });
    if (t > 6.3) addLabel(g, '2 + 5 = 7', [4.6, SUM_Y + 0.6], css(COL.sum), { fontSize: 44 });
  },
});
