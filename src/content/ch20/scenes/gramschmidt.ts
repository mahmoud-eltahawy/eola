import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawSegments, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';

export default defineScene({
  id: 'ch20/gramschmidt', title: 'Gram–Schmidt', duration: 9, camera: '2d',
  controls: [
    control('v1x', 'v₁.x', 3, -4, 4),
    control('v1y', 'v₁.y', 1, -4, 4),
    control('v2x', 'v₂.x', 1, -4, 4),
    control('v2y', 'v₂.y', 3, -4, 4),
  ],
  draw(g, { params: { v1x, v1y, v2x, v2y } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.45 });
    drawVector3(g, [0, 0], [v1x, v1y], COL.muted, { alpha: 0.6 });
    drawVector3(g, [0, 0], [v2x, v2y], COL.muted, { alpha: 0.6 });
    const l1 = Math.hypot(v1x, v1y);
    if (l1 < 0.001) {
      addLabel(g, 'v₁ is zero', [0, 5.4], css(COL.muted), { fontSize: 30 });
      return;
    }
    const e1 = [v1x / l1, v1y / l1] as const;
    drawVector3(g, [0, 0], [e1[0], e1[1]], COL.x);
    addLabel(g, 'e₁', [e1[0] + 0.3, e1[1] + 0.3], css(COL.x), { fontSize: 32 });

    const dot = v2x * e1[0] + v2y * e1[1];
    const foot = [dot * e1[0], dot * e1[1]] as const;
    drawSegments(g, [[v2x, v2y], [foot[0], foot[1]]], COL.accent, { dashed: true, alpha: 0.7 });
    const rx = v2x - foot[0];
    const ry = v2y - foot[1];
    const l2 = Math.hypot(rx, ry);
    if (l2 > 0.001) {
      drawVector3(g, [0, 0], [rx / l2, ry / l2], COL.v);
      addLabel(g, 'e₂', [rx / l2 + 0.3, ry / l2 + 0.3], css(COL.v), { fontSize: 32 });
    } else {
      addLabel(g, 'v₂ is already on v₁: no new direction', [0, 5.4], css(COL.muted), { fontSize: 28 });
    }
    addLabel(g, 'v₂ − its projection', [-5.2, 5.4], css(COL.accent), { fontSize: 28 });
  },
});
