import { COL, css } from '~/core/colors';
import { easeInOutCubic, progress } from '~/core/math';
import { addLabel, drawInfiniteLine, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const V: Pt = [1, 0.5];

/** Along an eigenvector: M v = λ v. λ scales the length, and a negative λ flips the direction. */
export default defineScene({
  id: 'ch06/eigenstretch', title: 'القيمة الذاتية عامل تمدد · Scaling factor', duration: 11, camera: '2d',
  draw(g, { t }) {
    drawInfiniteLine(g, [0, 0], V, COL.muted, { dashed: true, alpha: 0.4 });
    let lambda = 1;
    if (t < 4) lambda = 1 + 1.5 * easeInOutCubic(progress(t, 1, 3));
    else if (t > 6) lambda = 2.5 - 4 * easeInOutCubic(progress(t, 6, 3));
    drawVector3(g, [0, 0], V, COL.muted, { alpha: 0.4, headLength: 0.2 });
    if (Math.abs(lambda) > 0.05) drawVector3(g, [0, 0], [V[0] * lambda, V[1] * lambda], COL.accent);
    addLabel(g, 'v', [V[0] + 0.4, V[1] + 0.6], css(COL.muted));
    addLabel(g, `λ = ${lambda.toFixed(2)}`, [-6.5, 6.4], css(COL.accent), { fontSize: 44, scale: [2.6, 0.7] });
    addLabel(g, `λ v = (${(V[0] * lambda).toFixed(1)}, ${(V[1] * lambda).toFixed(1)})`, [-6.5, 5.4], css(COL.v), { fontSize: 34, scale: [3.2, 0.7] });
  },
});
