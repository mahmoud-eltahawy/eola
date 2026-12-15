import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

export default defineScene({
  id: 'ch22/polyspace', title: 'A polynomial is a vector', duration: 8, camera: '2d',
  controls: [
    control('a0', 'a₀', 0, -1, 1, 0.25),
    control('a1', 'a₁', 1, -1, 1, 0.25),
    control('a2', 'a₂', 0, -1, 1, 0.25),
    control('a3', 'a₃', 0, -1, 1, 0.25),
  ],
  draw(g, { params: { a0, a1, a2, a3 } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.4 });
    const curve: Pt[] = [];
    for (let i = 0; i <= 60; i += 1) {
      const x = -1.5 + (3 * i) / 60;
      curve.push([x, a0 + a1 * x + a2 * x * x + a3 * x * x * x]);
    }
    drawPolyline(g, curve, COL.v, { thickness: 3 });
    addLabel(g, `(a₀, a₁, a₂, a₃) = (${a0}, ${a1}, ${a2}, ${a3})`, [-4.2, 5.6], css(COL.muted), { fontSize: 28 });
  },
});
