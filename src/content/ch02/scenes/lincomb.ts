import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';

export default defineScene({
  id: 'ch02/lincomb', title: 'التركيب الخطي · Linear combination', duration: 12, camera: '2d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xy', alpha: 0.5 });
    const a = 2 * Math.sin(t * 0.6);
    const b = 1.5 * Math.cos(t * 0.45 + 0.5);
    drawVector3(g, [0, 0], [1, 0], COL.x, { headLength: 0.25 });
    drawVector3(g, [0, 0], [0, 1], COL.y, { headLength: 0.25 });
    drawVector3(g, [0, 0], [a, 0], COL.x, { alpha: 0.6 });
    drawVector3(g, [a, 0], [0, b], COL.y, { alpha: 0.6 });
    drawVector3(g, [0, 0], [a, b], COL.v);
    addLabel(g, 'î', [1, -0.5], css(COL.x));
    addLabel(g, 'ĵ', [-0.5, 1], css(COL.y));
    addLabel(g, `${a.toFixed(1)} î + ${b.toFixed(1)} ĵ`, [a + 1.4, b + 0.7], css(COL.v), { fontSize: 44 });
  },
});
