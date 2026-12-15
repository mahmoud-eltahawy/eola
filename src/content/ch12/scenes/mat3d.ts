import { COL, css } from '~/core/colors';
import { applyMat3, type Mat3 } from '~/core/math';
import { addLabel, drawAxes, drawGrid, drawSegments, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';
import { CORNERS, EDGES } from './cube';

/** A 3×3 matrix is a transformation of space: three columns, one per basis vector. */
export default defineScene({
  id: 'ch12/mat3d', title: 'المصفوفة 3×3 · A 3D matrix', duration: 10, camera: '3d',
  controls: [control('s', 'قص', 0, -1, 1, 0.5), control('h', 'تمدد z', 1, 0, 2, 0.5)],
  draw(g, { params: { s, h } }) {
    drawGrid(g, { plane: 'xz', alpha: 0.3, fade: true });
    drawAxes(g, { threeD: true, thickness: 1.5, alpha: 0.5 });
    const m: Mat3 = [1, s, 0, 0, 1, 0, 0, 0, h];
    const segs: Pt[] = [];
    for (const [i, j] of EDGES) {
      const a = CORNERS[i];
      const b = CORNERS[j];
      if (a === undefined || b === undefined) continue;
      const pa = applyMat3(m, a[0], a[1], a[2]);
      const pb = applyMat3(m, b[0], b[1], b[2]);
      segs.push([pa[0], pa[1], pa[2]], [pb[0], pb[1], pb[2]]);
    }
    drawSegments(g, segs, COL.muted, { alpha: 0.9 });
    drawVector3(g, [0, 0, 0], [m[0], m[3], m[6]], COL.x);
    drawVector3(g, [0, 0, 0], [m[1], m[4], m[7]], COL.y);
    drawVector3(g, [0, 0, 0], [m[2], m[5], m[8]], COL.z);
    addLabel(g, 'col 1', [m[0] + 0.3, m[3] + 0.3, m[6]], css(COL.x));
    addLabel(g, 'col 2', [m[1] + 0.3, m[4] + 0.3, m[7]], css(COL.y));
    addLabel(g, 'col 3', [m[2] + 0.3, m[5] + 0.3, m[8] + 0.3], css(COL.z));
  },
});
