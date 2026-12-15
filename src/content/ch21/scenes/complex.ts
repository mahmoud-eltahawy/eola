import { COL, css } from '~/core/colors';
import { addLabel, addMatrixLabel, drawGrid, drawPolyline, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const CIRCLE: readonly Pt[] = Array.from({ length: 65 }, (_, i): Pt => {
  const a = (i / 64) * Math.PI * 2;
  return [Math.cos(a) * 2, Math.sin(a) * 2];
});
const Z = [2, 1] as const;

export default defineScene({
  id: 'ch21/complex', title: 'Complex multiplication is rotation', duration: 8, camera: '2d',
  controls: [control('deg', 'angle', 45, 0, 360, 15)],
  draw(g, { params: { deg } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.4 });
    drawPolyline(g, CIRCLE, COL.muted, { alpha: 0.35 });
    const a = (deg * Math.PI) / 180;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    drawVector3(g, [0, 0], [Z[0], Z[1]], COL.v);
    drawVector3(g, [0, 0], [cos * Z[0] - sin * Z[1], sin * Z[0] + cos * Z[1]], COL.scaled);
    addLabel(g, 'z', [Z[0] + 0.4, Z[1] + 0.4], css(COL.v), { fontSize: 34 });
    addLabel(g, 'e^{iθ} z', [cos * Z[0] - sin * Z[1] + 0.4, sin * Z[0] + cos * Z[1] + 0.4], css(COL.scaled), { fontSize: 30 });
    addMatrixLabel(g, [[cos.toFixed(2), (-sin).toFixed(2)], [sin.toFixed(2), cos.toFixed(2)]], [-5.3, 5.2], css(COL.accent), {
      cellW: 64, rowH: 52, fontSize: 30, rowHeight: 0.5,
    });
  },
});
