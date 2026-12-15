import { COL, css } from '~/core/colors';
import type { Vec3 } from '~/core/math';
import { addLabel, drawAxes, drawGrid, drawSegments, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

/** A 3×2 matrix: two columns in space, fed by a 2D input; its image is a plane inside 3D. */
export default defineScene({
  id: 'ch08/to3d', title: 'من المستوى إلى الفضاء · 2D → 3D', duration: 10, camera: '3d',
  controls: [control('uz', 'z(î)', 0, -2, 2), control('vz', 'z(ĵ)', 0, -2, 2)],
  draw(g, { params: { uz, vz } }) {
    drawGrid(g, { plane: 'xz', alpha: 0.35, fade: true });
    drawAxes(g, { threeD: true, thickness: 1.5, alpha: 0.5 });
    const u: Vec3 = [1, 0, uz];
    const v: Vec3 = [0, 1, vz];
    const at = (a: number, b: number): Pt => [a * u[0] + b * v[0], a * u[1] + b * v[1], a * u[2] + b * v[2]];
    const segs: Pt[] = [];
    for (let k = -3; k <= 3; k++) {
      for (let s = -3; s < 3; s += 0.5) {
        segs.push(at(s, k), at(s + 0.5, k), at(k, s), at(k, s + 0.5));
      }
    }
    drawSegments(g, segs, COL.gridMajorLine, { alpha: 0.9 });
    drawVector3(g, [0, 0, 0], u, COL.x);
    drawVector3(g, [0, 0, 0], v, COL.y);
    addLabel(g, 'î ↦ u', [u[0] + 0.4, u[1] + 0.4, u[2]], css(COL.x));
    addLabel(g, 'ĵ ↦ v', [v[0] + 0.4, v[1] + 0.4, v[2]], css(COL.y));
  },
});
