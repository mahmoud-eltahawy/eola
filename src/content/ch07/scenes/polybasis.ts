import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawSegments } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { G, Pt } from '~/engine/types';

const curve = (g: G, fn: (x: number) => number, color: number, alpha: number, dashed = false): void => {
  const segs: Pt[] = [];
  for (let x = -6; x < 6; x += 0.1) {
    const y0 = fn(x);
    const y1 = fn(x + 0.1);
    if (Math.abs(y0) <= 8 && Math.abs(y1) <= 8) segs.push([x, y0], [x + 0.1, y1]);
  }
  drawSegments(g, segs, color, { alpha, ...(dashed ? { dashed: true } : {}) });
};

/** 1, x, x² are independent and span every quadratic: dimension 3. */
export default defineScene({
  id: 'ch07/polybasis', title: 'أساس كثيرات الحدود · A basis of polynomials', duration: 11, camera: '2d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xy', alpha: 0.25 });
    if (t > 0.5) curve(g, () => 1, COL.muted, 0.9);
    if (t > 2) curve(g, (x) => x, COL.x, 0.9);
    if (t > 3.5) curve(g, (x) => x * x, COL.y, 0.9);
    if (t > 5.5) curve(g, (x) => 1 + 0.5 * x + 0.3 * x * x, COL.accent, 1, true);
    addLabel(g, '1', [4.6, 1.4], css(COL.muted));
    addLabel(g, 'x', [4.6, 4.6], css(COL.x));
    addLabel(g, 'x²', [2.3, 5.6], css(COL.y));
    if (t > 5.5) addLabel(g, '1 + 0.5x + 0.3x²', [-6.4, 6.6], css(COL.accent), { fontSize: 34, scale: [3, 0.6] });
    addLabel(g, 'dim = 3', [-6.4, 5.6], css(COL.v), { fontSize: 36, scale: [2, 0.6] });
  },
});
