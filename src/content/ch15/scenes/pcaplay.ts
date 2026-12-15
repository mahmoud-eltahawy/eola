import { COL, css } from '~/core/colors';
import { mulMat, type Mat2 } from '~/core/math';
import { addLabel, drawPolyline, drawSegments } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';
import { principalAxes } from './axes';

const CIRCLE: readonly Pt[] = Array.from({ length: 40 }, (_, i): Pt => {
  const a = (i / 40) * Math.PI * 2;
  return [Math.cos(a), Math.sin(a)];
});

const axis = (angle: number, length: number): readonly Pt[] => [
  [-length * Math.cos(angle), -length * Math.sin(angle)],
  [length * Math.cos(angle), length * Math.sin(angle)],
];

/** Stretch and rotate the cloud: the principal axes (and singular values) follow it. */
export default defineScene({
  id: 'ch15/pcaplay', title: 'محاور السحابة · Axes of the cloud', duration: 10, camera: '2d',
  controls: [control('deg', 'دوران', 30, 0, 180, 15), control('st', 'تمدد', 2, 1, 3, 0.5)],
  draw(g, { params: { deg, st } }) {
    const th = (deg * Math.PI) / 180;
    const rotate: Mat2 = [Math.cos(th), -Math.sin(th), Math.sin(th), Math.cos(th)];
    const stretch: Mat2 = [st, 0, 0, 1];
    const m = mulMat(rotate, stretch);
    const pts: Pt[] = CIRCLE.map((p) => [m[0] * p[0] + m[1] * p[1], m[2] * p[0] + m[3] * p[1]]);
    const dots: Pt[] = pts.flatMap((p): Pt[] => [[p[0] - 0.05, p[1]], [p[0] + 0.05, p[1]], [p[0], p[1] - 0.05], [p[0], p[1] + 0.05]]);
    drawSegments(g, dots, COL.v, { alpha: 0.9 });
    const { angle, s1, s2 } = principalAxes(m);
    drawPolyline(g, axis(angle, s1), COL.x, { dashed: true, alpha: 0.9 });
    drawPolyline(g, axis(angle + Math.PI / 2, s2), COL.y, { dashed: true, alpha: 0.9 });
    addLabel(g, `σ₁ = ${s1.toFixed(2)}`, [-6.5, 6.4], css(COL.x), { fontSize: 36, scale: [2, 0.6] });
    addLabel(g, `σ₂ = ${s2.toFixed(2)}`, [-6.5, 5.5], css(COL.y), { fontSize: 36, scale: [2, 0.6] });
  },
});
