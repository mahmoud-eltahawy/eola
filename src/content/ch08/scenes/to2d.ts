import { COL, css } from '~/core/colors';
import { progress } from '~/core/math';
import { addLabel, drawGrid, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const C1: Pt = [2, 1];
const C2: Pt = [1, 3];
const C3: Pt = [-1, 1];

/** A 2×3 matrix: three columns, all in the plane; 3 inputs go in, 2 coordinates come out. */
export default defineScene({
  id: 'ch08/to2d', title: 'من الفضاء إلى المستوى · 3D → 2D', duration: 10, camera: '2d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xy', alpha: 0.3 });
    const p = progress(t, 0.5, 2);
    if (p > 0) drawVector3(g, [0, 0], [C1[0] * p, C1[1] * p], COL.x, { headLength: 0.25 });
    if (t > 2) drawVector3(g, [0, 0], C2, COL.y, { headLength: 0.25 });
    if (t > 3.5) drawVector3(g, [0, 0], C3, COL.scaled, { headLength: 0.25 });
    addLabel(g, '3 مدخلات، مخرجان', [-6.4, 6.4], css(COL.muted), { fontSize: 36, scale: [3, 0.7] });
    if (t > 5) addLabel(g, 'الصورة = مدى الأعمدة', [-6.3, 5.5], css(COL.accent), { fontSize: 34, scale: [3.2, 0.7] });
  },
});
