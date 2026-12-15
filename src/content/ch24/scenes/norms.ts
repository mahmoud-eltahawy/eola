import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const CIRCLE: readonly Pt[] = Array.from({ length: 65 }, (_, i): Pt => {
  const a = (i / 64) * Math.PI * 2;
  return [Math.cos(a), Math.sin(a)];
});

export default defineScene({
  id: 'ch24/norms', title: 'Three ways to measure size', duration: 8, camera: '2d',
  controls: [control('px', 'p.x', 3, -4, 4), control('py', 'p.y', 2, -4, 4)],
  draw(g, { params: { px, py } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.4 });
    drawPolyline(g, [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 0]], COL.x, { alpha: 0.7 });
    drawPolyline(g, CIRCLE, COL.y, { alpha: 0.7 });
    drawPolyline(g, [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]], COL.accent, { alpha: 0.7 });
    drawVector3(g, [0, 0], [px, py], COL.v);
    addLabel(g, 'p', [px + 0.3, py + 0.3], css(COL.v), { fontSize: 32 });
    addLabel(g, `‖p‖₁ = ${(Math.abs(px) + Math.abs(py)).toFixed(1)}`, [-4.6, 5.6], css(COL.x), { fontSize: 28 });
    addLabel(g, `‖p‖₂ = ${Math.hypot(px, py).toFixed(2)}`, [-4.6, 4.8], css(COL.y), { fontSize: 28 });
    addLabel(g, `‖p‖∞ = ${Math.max(Math.abs(px), Math.abs(py)).toFixed(1)}`, [-4.6, 4.0], css(COL.accent), { fontSize: 28 });
  },
});
