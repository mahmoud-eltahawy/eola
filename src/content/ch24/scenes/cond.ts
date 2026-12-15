import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const CIRCLE: readonly Pt[] = Array.from({ length: 65 }, (_, i): Pt => {
  const a = (i / 64) * Math.PI * 2;
  return [Math.cos(a), Math.sin(a)];
});

export default defineScene({
  id: 'ch24/cond', title: 'A circle becomes an ellipse', duration: 8, camera: '2d',
  controls: [control('s1', 'σ₁', 3, 0.2, 4, 0.2), control('s2', 'σ₂', 0.5, 0.2, 4, 0.2)],
  draw(g, { params: { s1, s2 } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.4 });
    drawPolyline(g, CIRCLE, COL.muted, { alpha: 0.4 });
    const ellipse = CIRCLE.map(([x, y]): Pt => [x * s1, y * s2]);
    drawPolyline(g, ellipse, COL.v, { thickness: 2 });
    drawVector3(g, [0, 0], [s1, 0], COL.x, { headLength: 0.16, headWidth: 0.09 });
    drawVector3(g, [0, 0], [0, s2], COL.y, { headLength: 0.16, headWidth: 0.09 });
    const big = Math.max(s1, s2);
    const small = Math.min(s1, s2);
    addLabel(g, `κ = ${(big / small).toFixed(2)}`, [-4.6, 5.6], css(COL.accent), { fontSize: 30 });
    addLabel(g, 'unit circle → ellipse', [-4.6, 4.8], css(COL.muted), { fontSize: 26 });
  },
});
