import { COL, css } from '~/core/colors';
import { easeOutCubic, progress } from '~/core/math';
import { addLabel, drawInfiniteLine, drawSegments, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const TICKS: readonly number[] = Array.from({ length: 15 }, (_, k) => k - 7).filter((i) => i !== 0);
const TICK_SEGMENTS: readonly Pt[] = TICKS.flatMap((i): Pt[] => [[i, -0.1], [i, 0.1]]);

export default defineScene({
  id: 'ch01/numberLine', title: 'المتجه كإزاحة · Displacement', duration: 9, camera: '2d',
  draw(g, { t }) {
    drawInfiniteLine(g, [0, 0, 0], [1, 0, 0], COL.text, { thickness: 1.5, alpha: 0.7 });
    drawSegments(g, TICK_SEGMENTS, COL.muted, { alpha: 0.6 });
    for (const i of TICKS) addLabel(g, String(i), [i, -0.4], css(COL.muted), { fontSize: 32 });
    const p = easeOutCubic(progress(t, 1.4, 1.1));
    if (p > 0) drawVector3(g, [0, 1], [2 * p, 0], COL.v, { headLength: 0.2, headWidth: 0.1 });
    if (t > 5.2) addLabel(g, '2 + 5 = 7', [3.5, 2], css(COL.sum), { fontSize: 48 });
  },
});
