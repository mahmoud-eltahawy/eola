import { COL, css } from '~/core/colors';
import { applyMat, type Mat2 } from '~/core/math';
import { addLabel, drawTransformedGrid, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const A: Mat2 = [2, 1, 1, 2];

/** Most directions get rotated by A; a few special ones only stretch. Watch the probe turn. */
export default defineScene({
  id: 'ch06/eigen', title: 'اتجاهات لا تُلوّى · Unrotated directions', duration: 12, camera: '2d',
  draw(g, { t }) {
    drawTransformedGrid(g, A, 8);
    const phi = t * 0.5;
    const p: Pt = [2.2 * Math.cos(phi), 2.2 * Math.sin(phi)];
    const mp: Pt = applyMat(A, p[0], p[1]);
    const cross = p[0] * mp[1] - p[1] * mp[0];
    const stays = Math.abs(cross) < 0.3;
    drawVector3(g, [0, 0], p, COL.muted, { alpha: 0.55, headLength: 0.2 });
    drawVector3(g, [0, 0], mp, stays ? COL.accent : COL.v, { headLength: 0.25 });
    addLabel(g, stays ? 'A v = λ v' : 'A v', [mp[0] + 0.4, mp[1] + 0.4], css(stays ? COL.accent : COL.v), { fontSize: 42 });
  },
});
