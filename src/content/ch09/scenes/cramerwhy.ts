import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const A1: Pt = [2, 1];
const A2: Pt = [-1, 2];

/** Both parallelograms share the base a₂; their area ratio is exactly x₁. */
export default defineScene({
  id: 'ch09/cramerwhy', title: 'لماذا تعمل القسمة؟ · Why it works', duration: 10, camera: '2d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xy', alpha: 0.3 });
    const k = 0.5 + 0.5 * Math.sin(t * 0.6);
    const b: Pt = [A1[0] * k, A1[1] * k];
    drawPolyline(g, [[0, 0], A1, [A1[0] + A2[0], A1[1] + A2[1]], A2, [0, 0]], COL.accent, { alpha: 0.9 });
    drawPolyline(g, [[0, 0], b, [b[0] + A2[0], b[1] + A2[1]], A2, [0, 0]], COL.v, { alpha: 0.9 });
    drawVector3(g, [0, 0], A1, COL.x, { headLength: 0.22 });
    drawVector3(g, [0, 0], A2, COL.y, { headLength: 0.22 });
    drawVector3(g, [0, 0], b, COL.v, { headLength: 0.22 });
    addLabel(g, 'a₁', [A1[0] + 0.4, A1[1] + 0.4], css(COL.x));
    addLabel(g, 'a₂', [A2[0] - 0.5, A2[1] + 0.4], css(COL.y));
    addLabel(g, 'b', [b[0] - 0.2, b[1] + 0.6], css(COL.v));
    addLabel(g, `x₁ = ${k.toFixed(2)} = مساحة الثاني ÷ الأول`, [-5.8, 6.4], css(COL.v), { fontSize: 32, scale: [4.2, 0.6] });
  },
});
