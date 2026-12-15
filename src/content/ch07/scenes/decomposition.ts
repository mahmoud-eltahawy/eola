import { COL, css } from '~/core/colors';
import { easeInOutCubic, mulMat, progress, type Mat2 } from '~/core/math';
import { addLabel, drawGrid, drawPolyline } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const circle: readonly Pt[] = Array.from({ length: 65 }, (_, i): Pt => {
  const t = (i / 64) * Math.PI * 2;
  return [Math.cos(t), Math.sin(t)];
});
const apply = (m: Mat2, p: Pt): Pt => [m[0] * p[0] + m[1] * p[1], m[2] * p[0] + m[3] * p[1]];
const rot = (deg: number): Mat2 => {
  const th = (deg * Math.PI) / 180;
  return [Math.cos(th), -Math.sin(th), Math.sin(th), Math.cos(th)];
};

/** A = U Σ Vᵀ: rotate, stretch, rotate back. Each phase is a different color. */
export default defineScene({
  id: 'ch07/decomposition', title: 'A = UΣVᵀ', duration: 12, camera: '2d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xy', alpha: 0.25 });
    const k1 = easeInOutCubic(progress(t, 1, 3));
    const k2 = easeInOutCubic(progress(t, 4.5, 2.5));
    const k3 = easeInOutCubic(progress(t, 7.5, 3));
    const stretch: Mat2 = [1 + 2 * k2, 0, 0, 1];
    const m = mulMat(rot(45 * k3), mulMat(stretch, rot(-45 * k1)));
    const phase = k3 > 0 ? 3 : k2 > 0 ? 2 : 1;
    const color = phase === 1 ? COL.x : phase === 2 ? COL.v : COL.accent;
    drawPolyline(g, circle.map((p) => apply(m, p)), color, { alpha: 0.95 });
    const label = phase === 1 ? 'Vᵀ: rotation' : phase === 2 ? 'Σ: stretch' : 'U: rotation';
    addLabel(g, label, [-6.4, 6.5], css(color), { fontSize: 40, scale: [3, 0.7] });
  },
});
