import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawInfiniteLine, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const C1: Pt = [2, 1];

/** Rank = dimension of the image; the second column swings onto the first and the rank drops 2 → 1. */
export default defineScene({
  id: 'ch04/rank', title: 'الرتبة · Rank', duration: 9, camera: '2d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xy', alpha: 0.35 });
    const swing = 0.5 + 0.5 * Math.sin(t * 0.7 - 1);
    const c2: Pt = [1 + 5 * swing, 2 + swing]; // (1, 2) -> (6, 3) = 3·C1
    const cross = C1[0] * c2[1] - C1[1] * c2[0];
    const rank = Math.abs(cross) < 0.08 ? 1 : 2;
    if (rank === 1) drawInfiniteLine(g, [0, 0], C1, COL.v, { dashed: true, alpha: 0.6 });
    drawVector3(g, [0, 0], C1, COL.x, { headLength: 0.25 });
    drawVector3(g, [0, 0], c2, COL.y, { headLength: 0.25 });
    addLabel(g, `rank = ${rank}`, [-5.5, 6.4], css(COL.accent), { fontSize: 44, scale: [2.6, 0.65] });
    addLabel(g, `nullity = ${2 - rank}`, [-5.5, 5.4], css(COL.muted), { fontSize: 36, scale: [2.6, 0.65] });
  },
});
