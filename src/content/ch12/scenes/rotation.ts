import { COL, css } from '~/core/colors';
import { applyMat3, rotZ } from '~/core/math';
import { addLabel, drawAxes, drawGrid, drawSegments, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';
import { CORNERS, EDGES } from './cube';

/** A rotation is a 3×3 matrix with determinant 1: it turns space without changing volume. */
export default defineScene({
  id: 'ch12/rotation', title: 'الدوران في الفضاء · Rotating space', duration: 10, camera: '3d',
  controls: [control('deg', 'زاوية', 30, -180, 180, 15)],
  draw(g, { params: { deg } }) {
    drawGrid(g, { plane: 'xz', alpha: 0.3, fade: true });
    drawAxes(g, { threeD: true, thickness: 1.5, alpha: 0.5 });
    const m = rotZ((deg * Math.PI) / 180);
    const segs: Pt[] = [];
    for (const [i, j] of EDGES) {
      const a = CORNERS[i];
      const b = CORNERS[j];
      if (a === undefined || b === undefined) continue;
      const pa = applyMat3(m, a[0], a[1], a[2]);
      const pb = applyMat3(m, b[0], b[1], b[2]);
      segs.push([pa[0], pa[1], pa[2]], [pb[0], pb[1], pb[2]]);
    }
    drawSegments(g, segs, COL.accent, { alpha: 0.95 });
    drawVector3(g, [0, 0, 0], [m[0], m[3], m[6]], COL.x);
    drawVector3(g, [0, 0, 0], [m[1], m[4], m[7]], COL.y);
    drawVector3(g, [0, 0, 0], [m[2], m[5], m[8]], COL.z);
    addLabel(g, `θ = ${deg}°`, [-3.5, 3.5, 0], css(COL.accent), { fontSize: 44, scale: [2, 0.7] });
  },
});
