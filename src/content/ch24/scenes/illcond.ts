import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawInfiniteLine, drawSegments } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';

export default defineScene({
  id: 'ch24/illcond', title: 'Nearly parallel lines', duration: 9, camera: '2d',
  controls: [control('delta', 'slope gap', 0.4, 0.05, 1, 0.05)],
  draw(g, { params: { delta } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.4 });
    drawInfiniteLine(g, [0, 0], [1, 1], COL.v, { thickness: 2 });
    drawInfiniteLine(g, [0, 1], [1, 1 + delta], COL.scaled, { thickness: 2 });
    const x = -1 / delta;
    const y = x;
    if (Math.abs(x) < 7.5 && Math.abs(y) < 7.5) {
      drawSegments(g, [[x - 0.2, y], [x + 0.2, y], [x, y - 0.2], [x, y + 0.2]], COL.accent, { thickness: 3 });
    }
    addLabel(g, `intersection = (${x.toFixed(2)}, ${y.toFixed(2)})`, [-4.8, 5.6], css(COL.accent), { fontSize: 28 });
    addLabel(g, 'a tiny slope change moves it far', [-4.8, 4.8], css(COL.muted), { fontSize: 26 });
  },
});
