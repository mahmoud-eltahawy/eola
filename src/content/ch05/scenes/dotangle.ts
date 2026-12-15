import { COL, css } from '~/core/colors';
import { dot } from '~/core/math';
import { addLabel, drawGrid, drawPolyline, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const U: Pt = [4, 0];
const R = 3;

/** u·v = |u||v|cosθ: zero at 90°, negative once the angle is obtuse. */
export default defineScene({
  id: 'ch05/dotangle', title: 'الزاوية والإشارة · Angle and sign', duration: 10, camera: '2d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xy', alpha: 0.4 });
    const theta = Math.PI * (0.5 - 0.5 * Math.cos(t * 0.7)); // 0..π smoothly
    const v: Pt = [R * Math.cos(theta), R * Math.sin(theta)];
    const value = dot(U, v);
    drawVector3(g, [0, 0], U, COL.x, { headLength: 0.25 });
    drawVector3(g, [0, 0], v, COL.y, { headLength: 0.25 });
    const arc: Pt[] = [];
    for (let a = 0; a <= theta; a += 0.05) arc.push([1.4 * Math.cos(a), 1.4 * Math.sin(a)]);
    drawPolyline(g, arc, COL.muted, { alpha: 0.8 });
    addLabel(g, `θ = ${Math.round((theta * 180) / Math.PI)}°`, [1.8 * Math.cos(theta / 2), 1.8 * Math.sin(theta / 2)], css(COL.muted), { fontSize: 36 });
    addLabel(g, `u·v = ${value.toFixed(1)}`, [-6.5, 6.4], css(value < 0 ? COL.y : COL.v), { fontSize: 38, scale: [2.8, 0.7] });
  },
});
