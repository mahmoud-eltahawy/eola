import { COL, css } from '~/core/colors';
import { easeInOutCubic, progress, type Mat2 } from '~/core/math';
import { addLabel, drawGrid, drawPolyline } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const M: Mat2 = [2, 1, 1, 2];
const circle: readonly Pt[] = Array.from({ length: 65 }, (_, i): Pt => {
  const t = (i / 64) * Math.PI * 2;
  return [Math.cos(t), Math.sin(t)];
});
const apply = (m: Mat2, p: Pt): Pt => [m[0] * p[0] + m[1] * p[1], m[2] * p[0] + m[3] * p[1]];

/** A matrix turns the unit circle into an ellipse: its axes are the singular directions. */
export default defineScene({
  id: 'ch07/svd', title: 'دائرة إلى قطع ناقص · Circle to ellipse', duration: 10, camera: '2d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xy', alpha: 0.25 });
    const k = easeInOutCubic(progress(t, 1, 5));
    const m: Mat2 = [1 + (M[0] - 1) * k, M[1] * k, M[2] * k, 1 + (M[3] - 1) * k];
    drawPolyline(g, circle, COL.muted, { alpha: 0.6 });
    drawPolyline(g, circle.map((p) => apply(m, p)), COL.accent, { alpha: 0.95 });
    addLabel(g, 'vᵀ', [1.2, -1.4], css(COL.muted), { fontSize: 40, scale: [1, 0.5] });
    addLabel(g, 'A', [-1.8, 2.6], css(COL.accent), { fontSize: 44, scale: [1, 0.5] });
  },
});
