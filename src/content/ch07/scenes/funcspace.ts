import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawSegments } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { G, Pt } from '~/engine/types';

const F = (x: number): number => (x * x) / 2 - 2;
const Gf = (x: number): number => 2 - (x * x) / 3;

/** Sample a curve, keeping only the pieces inside the ±8 frame. */
function curve(g: G, fn: (x: number) => number, color: number, opts: { alpha: number; dashed?: boolean }): void {
  const segs: Pt[] = [];
  for (let x = -7; x < 7; x += 0.1) {
    const y0 = fn(x);
    const y1 = fn(x + 0.1);
    if (Math.abs(y0) <= 8 && Math.abs(y1) <= 8) segs.push([x, y0], [x + 0.1, y1]);
  }
  drawSegments(g, segs, color, { alpha: opts.alpha, ...(opts.dashed === true ? { dashed: true } : {}) });
}

/** Functions are vectors too: add them point by point, scale them point by point. */
export default defineScene({
  id: 'ch07/funcspace', title: 'فضاء الدوال · Function space', duration: 11, camera: '2d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xy', alpha: 0.25 });
    if (t > 0.5) {
      curve(g, F, COL.x, { alpha: Math.min(1, t - 0.5) });
      addLabel(g, 'f', [-2.6, F(-2.6) + 0.5], css(COL.x));
    }
    if (t > 2.5) {
      curve(g, Gf, COL.y, { alpha: Math.min(1, t - 2.5) });
      addLabel(g, 'g', [2.4, Gf(2.4) + 0.5], css(COL.y));
    }
    if (t > 4.5) {
      curve(g, (x) => F(x) + Gf(x), COL.accent, { alpha: Math.min(1, t - 4.5) });
      addLabel(g, 'f + g', [-3.6, F(-3.6) + Gf(-3.6) + 0.5], css(COL.accent));
    }
    if (t > 6.5) {
      curve(g, (x) => 2 * F(x), COL.scaled, { alpha: Math.min(1, t - 6.5), dashed: true });
      addLabel(g, '2f', [3.2, 2 * F(3.2) + 0.5], css(COL.scaled));
    }
  },
});
