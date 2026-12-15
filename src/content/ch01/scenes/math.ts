import { COL, css } from '~/core/colors';
import { addLabel } from '~/engine/draw';
import { defineScene } from '~/engine/scene';

/** Same two operations, four very different "kinds of vector". */
const ROWS: readonly (readonly [name: string, expr: string])[] = [
  ['Arrows', 'u + v   ·   2u'],
  ['Lists', '[1,2] + [3,4]   ·   2[1,2]'],
  ['Functions', 'f(x) + g(x)   ·   2f(x)'],
  ['Polynomials', '(x²+1) + 3x   ·   2(x²+1)'],
];

export default defineScene({
  id: 'ch01/math', title: "A mathematician's view", duration: 9, camera: '2d',
  draw(g, { t }) {
    ROWS.forEach(([name, expr], i) => {
      if (t < 0.6 + i * 1.4) return;
      const y = 3.4 - i * 1.9;
      addLabel(g, name, [-4.2, y], css(COL.accent), { fontSize: 64, scale: [4, 1] });
      addLabel(g, expr, [2.4, y], css(COL.text), { fontSize: 36, scale: [6, 1.5] });
    });
    if (t > 6.5) addLabel(g, 'All obey the same addition and scaling rules', [0, -4.6], css(COL.v), { fontSize: 38, scale: [7.5, 1.9] });
  },
});
