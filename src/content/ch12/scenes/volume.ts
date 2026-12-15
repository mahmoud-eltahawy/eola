import { COL, css } from '~/core/colors';
import { applyMat3, det3, easeOutCubic, IDENTITY3, mixMat3, progress, type Mat3 } from '~/core/math';
import { addLabel, drawAxes, drawGrid, drawSegments, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';
import { CORNERS, EDGES } from './cube';

const M: Mat3 = [2, 1, 0, 0, 1, 0, 0, 0, 1.5];

const cubeSegments = (m: Mat3): Pt[] => {
  const segs: Pt[] = [];
  for (const [i, j] of EDGES) {
    const a = CORNERS[i];
    const b = CORNERS[j];
    if (a === undefined || b === undefined) continue;
    const pa = applyMat3(m, a[0], a[1], a[2]);
    const pb = applyMat3(m, b[0], b[1], b[2]);
    segs.push([pa[0], pa[1], pa[2]], [pb[0], pb[1], pb[2]]);
  }
  return segs;
};

/** The unit cube's image has volume |det|: the 3D meaning of the determinant. */
export default defineScene({
  id: 'ch12/volume', title: 'المحدد حجم · Determinant is volume', duration: 10, camera: '3d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xz', alpha: 0.3, fade: true });
    drawAxes(g, { threeD: true, thickness: 1.5, alpha: 0.4 });
    const k = easeOutCubic(progress(t, 1, 3));
    const m = mixMat3(IDENTITY3, M, k);
    drawSegments(g, cubeSegments(IDENTITY3), COL.muted, { alpha: 0.4 });
    drawSegments(g, cubeSegments(m), COL.v, { alpha: 0.95 });
    drawVector3(g, [0, 0, 0], [m[0], m[3], m[6]], COL.x);
    drawVector3(g, [0, 0, 0], [m[1], m[4], m[7]], COL.y);
    drawVector3(g, [0, 0, 0], [m[2], m[5], m[8]], COL.z);
    addLabel(g, `|det| = ${Math.abs(det3(m)).toFixed(2)}`, [-3.5, 3.5, 0], css(COL.v), { fontSize: 44, scale: [2.6, 0.7] });
  },
});
