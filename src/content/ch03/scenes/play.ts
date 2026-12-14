import { COL, css } from '~/core/colors';
import { addLabel, addMatrixLabel, drawTransformedGrid, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';

const f = (n: number): string => (Math.round(n * 10) / 10).toString();

export default defineScene({
  id: 'ch03/play', title: 'ضرب مصفوفة في متجه · Matrix–vector product', duration: 10, camera: '2d',
  controls: [
    control('a', 'a', 1), control('b', 'b', 1), control('c', 'c', 0), control('d', 'd', 1),
    control('x', 'x', 1, -3, 3), control('y', 'y', 1, -3, 3),
  ],
  task: { goal: ({ a, b, c, d }) => a === 2 && b === 0 && c === 0 && d === 2 },
  draw(g, { params: { a, b, c, d, x, y } }) {
    drawTransformedGrid(g, [a, b, c, d]);
    drawVector3(g, [0, 0], [x, y], COL.text, { alpha: 0.45 });                 // v before
    drawVector3(g, [0, 0], [a, c], COL.x, { headLength: 0.3, alpha: 0.9 });    // M î
    drawVector3(g, [0, 0], [b, d], COL.y, { headLength: 0.3, alpha: 0.9 });    // M ĵ
    const rx = a * x + b * y;
    const ry = c * x + d * y;
    drawVector3(g, [0, 0], [rx, ry], COL.v);                                   // M v

    // M · v = result
    const k = css(COL.v);
    const o = { rowHeight: 0.7 } as const;
    addMatrixLabel(g, [[f(a), f(b)], [f(c), f(d)]], [-4.6, 6.2], k, o);
    addMatrixLabel(g, [[f(x)], [f(y)]], [-2.2, 6.2], css(COL.text), o);
    addLabel(g, '=', [-1, 6.2], k, { fontSize: 80, scale: [1, 0.25] });
    addMatrixLabel(g, [[f(rx)], [f(ry)]], [0.4, 6.2], k, o);
    addLabel(g, `det = ${f(a * d - b * c)}`, [4.4, 6.2], css(COL.muted), { fontSize: 44, scale: [3, 0.75] });
  },
});
