import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawSegments } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';

export default defineScene({
  id: 'ch24/cancel', title: 'Subtracting nearly equal numbers', duration: 8, camera: '2d',
  controls: [control('e', 'exponent', 8, 2, 16, 1)],
  draw(g, { params: { e } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.35 });
    const eps = 10 ** -e;
    drawSegments(g, [[0, 0], [6, 0]], COL.muted, { thickness: 2 });
    drawSegments(g, [[6, -0.3], [6, 0.3]], COL.v, { thickness: 3 });
    drawSegments(g, [[6 - 6 * eps, -0.3], [6 - 6 * eps, 0.3]], COL.scaled, { thickness: 3 });
    addLabel(g, '1', [6.2, -0.5], css(COL.v), { fontSize: 30 });
    addLabel(g, '1 − 10^{−e}', [3.4, 0.6], css(COL.scaled), { fontSize: 28 });
    addLabel(g, `difference = 10^${-e}`, [-4.8, 5.6], css(COL.accent), { fontSize: 30 });
    addLabel(g, `digits left ≈ 16 − ${e}`, [-4.8, 4.8], css(COL.muted), { fontSize: 28 });
  },
});
