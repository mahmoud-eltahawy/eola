import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline, drawSegments } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const X0 = -6;
const X1 = 6;
const Y0 = -4;
const Y1 = 4;
const at = (t: number, f: number): Pt => [X0 + (X1 - X0) * t, Y0 + (Y1 - Y0) * f];

export default defineScene({
  id: 'ch19/persp', title: 'Why perspective needs a correction', duration: 9, camera: '2d',
  controls: [control('w1', 'far depth', 4, 2, 6)],
  draw(g, { params: { w1 } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.35 });
    drawSegments(g, [[X0, Y0], [X1, Y0], [X0, Y0], [X0, Y1]], COL.muted, { alpha: 0.7 });
    drawPolyline(g, [at(0, 0), at(1, 1)], COL.x, { thickness: 2 });
    const curve: Pt[] = [];
    for (let i = 0; i <= 40; i += 1) {
      const t = i / 40;
      const f = t / (w1 - (w1 - 1) * t);
      curve.push(at(t, f));
    }
    drawPolyline(g, curve, COL.v, { thickness: 3 });
    addLabel(g, 'screen-linear', [1.2, 2.8], css(COL.x), { fontSize: 30 });
    addLabel(g, 'perspective-correct', [1.2, 1.8], css(COL.v), { fontSize: 30 });
    addLabel(g, 'screen position →', [3.4, Y0 - 0.8], css(COL.muted), { fontSize: 26, minPx: 0 });
    addLabel(g, 'attribute →', [X0 - 0.4, 3.4], css(COL.muted), { fontSize: 26, minPx: 0 });
  },
});
