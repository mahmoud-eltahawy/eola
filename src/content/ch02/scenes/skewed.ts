import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';

const V = [2, 1] as const;
const W = [-1, 1] as const;
/** 2·V − W */
const TARGET = [5, 1] as const;

export default defineScene({
  id: 'ch02/skewed', title: 'أساس آخر · Another basis', duration: 10, camera: '2d',
  controls: [control('a', 'a', 0, -2, 3), control('b', 'b', 0, -3, 2)],
  task: { goal: ({ a, b }) => a === 2 && b === -1 },
  draw(g, { params: { a, b } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.3 });

    const [tx, ty] = TARGET;
    drawPolyline(g, [[tx - 0.3, ty], [tx, ty + 0.3], [tx + 0.3, ty], [tx, ty - 0.3], [tx - 0.3, ty]], COL.muted, { dashed: true, alpha: 0.9 });
    addLabel(g, 'الهدف', [tx + 0.45, ty + 0.45], css(COL.muted), { fontSize: 40 });

    // the ingredients
    drawVector3(g, [0, 0], V, COL.v, { alpha: 0.55, headLength: 0.22 });
    drawVector3(g, [0, 0], W, COL.scaled, { alpha: 0.55, headLength: 0.22 });
    addLabel(g, 'v', [V[0] + 0.2, V[1] + 0.5], css(COL.v));
    addLabel(g, 'w', [W[0] - 0.4, W[1] + 0.4], css(COL.scaled));

    // the recipe a·v + b·w, step by step
    drawVector3(g, [0, 0], [a * V[0], a * V[1]], COL.x, { alpha: 0.85 });
    drawVector3(g, [a * V[0], a * V[1]], [b * W[0], b * W[1]], COL.y, { alpha: 0.85 });
    drawPolyline(g, [[0, b * W[1]], [a * V[0], b * W[1]]], COL.muted, { dashed: true, alpha: 0.5 });
    drawVector3(g, [0, 0], [a * V[0] + b * W[0], a * V[1] + b * W[1]], COL.accent);
    addLabel(g, `${a}·v + ${b}·w`, [a * V[0] + b * W[0] + 0.35, a * V[1] + b * W[1] - 0.65], css(COL.accent), { fontSize: 44 });
  },
});
