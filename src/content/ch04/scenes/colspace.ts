import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';

const TARGET = [3, 1] as const;

/** The column space is everything A can output: the target is reachable iff it lies in the span of the columns. */
export default defineScene({
  id: 'ch04/colspace', title: 'فضاء الأعمدة · Column space', duration: 10, camera: '2d',
  controls: [control('a', 'a', 1), control('b', 'b', 0), control('c', 'c', 0), control('d', 'd', 1)],
  draw(g, { params: { a, b, c, d } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.35 });
    const determinant = a * d - b * c;
    const onFirst = Math.abs(a * TARGET[1] - c * TARGET[0]) < 0.01 && Math.hypot(a, c) > 0.01;
    const onSecond = Math.abs(b * TARGET[1] - d * TARGET[0]) < 0.01 && Math.hypot(b, d) > 0.01;
    const reachable = Math.abs(determinant) > 0.01 || onFirst || onSecond;
    drawVector3(g, [0, 0], [a, c], COL.x, { headLength: 0.25 });
    drawVector3(g, [0, 0], [b, d], COL.y, { headLength: 0.25 });
    drawVector3(g, [0, 0], TARGET, reachable ? COL.v : COL.muted, { headLength: 0.25, alpha: reachable ? 1 : 0.5 });
    addLabel(g, reachable ? 'قابل للوصول' : 'خارج المدى', [3.4, 1.6], css(reachable ? COL.v : COL.muted), { fontSize: 38, scale: [3, 0.75] });
    addLabel(g, `det = ${determinant.toFixed(2)}`, [-5.5, 6.4], css(COL.muted), { fontSize: 36, scale: [2.4, 0.6] });
  },
});
