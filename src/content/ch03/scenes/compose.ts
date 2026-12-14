import { COL, css } from '~/core/colors';
import { mulMat, type Mat2 } from '~/core/math';
import { addLabel, addMatrixLabel, drawSegments, drawTransformedGrid, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const DEG = Math.PI / 180;
const SQUARE: readonly Pt[] = [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]];
const f = (n: number): string => (Math.round(n * 10) / 10).toString();
const apply = (m: Mat2, p: Pt): Pt => [m[0] * p[0] + m[1] * p[1], m[2] * p[0] + m[3] * p[1]];

export default defineScene({
  id: 'ch03/compose', title: 'تركيب تحويلين · Composition', duration: 10, camera: '2d',
  controls: [control('s', 'قص', 1, -2, 2, 0.5), control('deg', 'دوران', 0, -90, 90, 15)],
  draw(g, { params: { s, deg } }) {
    const th = deg * DEG;
    // A = shear, then B = rotation: the composite is B·A (apply A first).
    const shear: Mat2 = [1, s, 0, 1];
    const rotate: Mat2 = [Math.cos(th), -Math.sin(th), Math.sin(th), Math.cos(th)];
    const both = mulMat(rotate, shear);

    drawTransformedGrid(g, both);
    drawSegments(g, SQUARE.map((p) => apply(shear, p)), COL.muted, { alpha: 0.8 });
    drawSegments(g, SQUARE.map((p) => apply(both, p)), COL.accent);
    drawVector3(g, [0, 0], [both[0], both[2]], COL.x, { headLength: 0.25 });
    drawVector3(g, [0, 0], [both[1], both[3]], COL.y, { headLength: 0.25 });
    addLabel(g, 'B(A(□))', [both[0] + 0.4, both[2] + 0.5], css(COL.accent), { fontSize: 42 });
    addMatrixLabel(g, [[f(both[0]), f(both[1])], [f(both[2]), f(both[3])]], [-5.2, 6.3], css(COL.accent), { rowHeight: 0.7 });
  },
});
