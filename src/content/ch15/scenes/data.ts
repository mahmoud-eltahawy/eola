import { COL, css } from '~/core/colors';
import type { Mat2 } from '~/core/math';
import { addLabel, drawPolyline, drawSegments } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';
import { principalAxes } from './axes';

const M: Mat2 = [2.2, 0.9, 0.9, 1.1];
const GOLDEN = 2.399963;
const N = 70;
const POINTS: readonly Pt[] = Array.from({ length: N }, (_, i) => {
  const r = Math.sqrt((i + 0.5) / N);
  const a = i * GOLDEN;
  return [M[0] * (r * Math.cos(a)) + M[1] * (r * Math.sin(a)), M[2] * (r * Math.cos(a)) + M[3] * (r * Math.sin(a))];
});

const axis = (angle: number, length: number): readonly Pt[] => [
  [-length * Math.cos(angle), -length * Math.sin(angle)],
  [length * Math.cos(angle), length * Math.sin(angle)],
];

/** A data cloud has a natural set of axes: the directions of most and least spread. */
export default defineScene({
  id: 'ch15/data', title: 'البيانات كسحابة · A cloud of data', duration: 10, camera: '2d',
  draw(g, { t }) {
    const shown = Math.floor(Math.min(1, t / 3) * N);
    const dots: Pt[] = [];
    for (let i = 0; i < shown; i++) {
      const p = POINTS[i];
      if (p === undefined) continue;
      dots.push([p[0] - 0.05, p[1]], [p[0] + 0.05, p[1]], [p[0], p[1] - 0.05], [p[0], p[1] + 0.05]);
    }
    drawSegments(g, dots, COL.v, { alpha: 0.9 });
    if (t > 3.5) {
      const { angle, s1, s2 } = principalAxes(M);
      drawPolyline(g, axis(angle, s1), COL.x, { dashed: true, alpha: 0.9 });
      drawPolyline(g, axis(angle + Math.PI / 2, s2), COL.y, { dashed: true, alpha: 0.9 });
      addLabel(g, `σ₁ = ${s1.toFixed(2)}`, [s1 * Math.cos(angle) + 0.3, s1 * Math.sin(angle) + 0.4], css(COL.x), { fontSize: 36, scale: [2, 0.6] });
      addLabel(g, `σ₂ = ${s2.toFixed(2)}`, [-s2 * Math.sin(angle) - 1.2, s2 * Math.cos(angle) + 0.4], css(COL.y), { fontSize: 36, scale: [2, 0.6] });
    }
  },
});
