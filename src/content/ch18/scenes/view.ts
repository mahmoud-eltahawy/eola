import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawSegments, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';

const P = [5, 3] as const;

export default defineScene({
  id: 'ch18/view', title: 'The view matrix', duration: 10, camera: '2d',
  controls: [
    control('cx', 'camera x', 1, -3, 3),
    control('cy', 'camera y', 1, -3, 3),
    control('deg', 'camera angle', 0, 0, 180, 15),
  ],
  draw(g, { params: { cx, cy, deg } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.45 });
    const a = (deg * Math.PI) / 180;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    drawVector3(g, [cx, cy], [cos * 2, sin * 2], COL.x, { alpha: 0.8, headLength: 0.16, headWidth: 0.09 });
    drawVector3(g, [cx, cy], [-sin * 2, cos * 2], COL.y, { alpha: 0.8, headLength: 0.16, headWidth: 0.09 });
    drawSegments(g, [[cx, cy], [P[0], P[1]]], COL.muted, { dashed: true, alpha: 0.6 });
    drawVector3(g, [0, 0], [P[0], P[1]], COL.v, { headLength: 0.18, headWidth: 0.1 });
    addLabel(g, 'world point', [P[0] + 0.4, P[1] + 0.4], css(COL.v), { fontSize: 32 });
    addLabel(g, 'camera', [cx - 0.4, cy - 0.7], css(COL.muted), { fontSize: 30 });

    const dx = P[0] - cx;
    const dy = P[1] - cy;
    const localX = dx * cos + dy * sin;
    const localY = -dx * sin + dy * cos;
    addLabel(g, `camera coords = (${localX.toFixed(1)}, ${localY.toFixed(1)})`, [-3.2, -6.4], css(COL.accent), { fontSize: 30 });
  },
});
