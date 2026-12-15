import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';

export default defineScene({
  id: 'ch20/normalmatrix', title: 'Normals do not transform like tangents', duration: 9, camera: '2d',
  controls: [control('s', 'shear', 1, -2, 2)],
  draw(g, { params: { s } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.45 });
    drawPolyline(g, [[-3, 0], [3, 0]], COL.muted, { alpha: 0.6 });
    drawVector3(g, [0, 0], [0, 1], COL.y, { alpha: 0.7 });
    addLabel(g, 'tangent + normal', [-5.8, 1.6], css(COL.muted), { fontSize: 28 });

    drawPolyline(g, [[-3, -3 * s], [3, 3 * s]], COL.x, { thickness: 2 });
    drawVector3(g, [0, 0], [s, 1], COL.y, { alpha: 0.8 });
    drawVector3(g, [0, 0], [-s, 1], COL.v);
    addLabel(g, 'M n (wrong)', [s + 0.3, 1.2], css(COL.y), { fontSize: 28 });
    addLabel(g, '(M⁻¹)ᵀ n (right)', [-s - 2.6, 1.2], css(COL.v), { fontSize: 28 });
    addLabel(g, 'the transformed line', [1.4, 4.6], css(COL.x), { fontSize: 28 });
  },
});
