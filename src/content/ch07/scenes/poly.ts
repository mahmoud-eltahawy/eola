import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawSegments } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

/** A polynomial is a vector: its coordinates are its coefficients (constant, x, x²). */
export default defineScene({
  id: 'ch07/poly', title: 'كثيرة الحدود كمتجه · A polynomial is a vector', duration: 10, camera: '2d',
  controls: [control('a', 'x²', 0, -2, 2), control('b', 'x', 1, -2, 2), control('c', 'ثابت', 0, -3, 3)],
  draw(g, { params: { a, b, c } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.3 });
    const segs: Pt[] = [];
    for (let x = -7; x < 7; x += 0.1) {
      const y0 = a * x * x + b * x + c;
      const y1 = a * (x + 0.1) * (x + 0.1) + b * (x + 0.1) + c;
      if (Math.abs(y0) <= 8 && Math.abs(y1) <= 8) segs.push([x, y0], [x + 0.1, y1]);
    }
    drawSegments(g, segs, COL.accent, { alpha: 0.95 });
    addLabel(g, `p(x) = ${a}x² + ${b}x + ${c}`, [-6.3, 6.4], css(COL.accent), { fontSize: 36, scale: [3.2, 0.7] });
    addLabel(g, `الإحداثيات (c, b, a) = (${c}, ${b}, ${a})`, [-6.1, 5.5], css(COL.muted), { fontSize: 32, scale: [3.6, 0.7] });
  },
});
