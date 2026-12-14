import { COL, css } from '~/core/colors';
import { easeInOutCubic, lerp, progress } from '~/core/math';
import { addLabel, drawGrid, drawSegments, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const V = [2, 1] as const;
const W0 = [-1, 2] as const;

export default defineScene({
  id: 'ch02/span', title: 'الفضاء المولَّد · Span', duration: 10, camera: '2d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xy', alpha: 0.3 });
    // w slides onto the line through v between t=4 and t=7
    const k = easeInOutCubic(progress(t, 4, 3));
    const wx = lerp(W0[0], 1.5 * V[0], k);
    const wy = lerp(W0[1], 1.5 * V[1], k);

    const dots: Pt[] = [];
    for (let a = -8; a <= 8; a += 0.5) {
      for (let b = -8; b <= 8; b += 0.5) {
        const x = a * V[0] + b * wx;
        const y = a * V[1] + b * wy;
        if (Math.abs(x) < 9 && Math.abs(y) < 9) dots.push([x - 0.05, y], [x + 0.05, y]);
      }
    }
    drawSegments(g, dots, COL.accent, { alpha: 0.75 });
    drawVector3(g, [0, 0], V, COL.v);
    drawVector3(g, [0, 0], [wx, wy], COL.scaled);
    addLabel(g, 'v', [V[0] + 0.4, V[1] + 0.5], css(COL.v));
    addLabel(g, 'w', [wx - 0.4, wy + 0.5], css(COL.scaled));
  },
});
