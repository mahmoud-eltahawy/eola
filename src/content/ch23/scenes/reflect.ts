import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawSegments, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';

export default defineScene({
  id: 'ch23/reflect', title: 'Reflection across a normal', duration: 8, camera: '2d',
  controls: [control('deg', 'incoming angle', 40, 10, 80)],
  draw(g, { params: { deg } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.4 });
    const a = (deg * Math.PI) / 180;
    const d = [Math.cos(a), -Math.sin(a)] as const;
    drawSegments(g, [[-6, 0], [6, 0]], COL.muted, { alpha: 0.6 });
    drawVector3(g, [0, 0], [0, 2], COL.y, { alpha: 0.7 });
    drawSegments(g, [[-d[0] * 3, -d[1] * 3], [0, 0]], COL.v, { thickness: 2 });
    drawSegments(g, [[0, 0], [d[0] * 3, -d[1] * 3]], COL.scaled, { thickness: 2 });
    addLabel(g, 'd', [-d[0] * 3 + 0.2, -d[1] * 3 + 0.3], css(COL.v), { fontSize: 32 });
    addLabel(g, "d′", [d[0] * 3 + 0.2, -d[1] * 3 + 0.3], css(COL.scaled), { fontSize: 32 });
    addLabel(g, 'n', [0.3, 2.2], css(COL.y), { fontSize: 32 });
  },
});
