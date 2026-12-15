import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline, drawSegments } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const S = 4;
const SQUARE: readonly Pt[] = [[-S, -S], [S, -S], [S, S], [-S, S], [-S, -S]];
const CIRCLE: readonly Pt[] = Array.from({ length: 65 }, (_, i): Pt => {
  const a = (i / 64) * Math.PI * 2;
  return [Math.cos(a) * S, Math.sin(a) * S];
});

export default defineScene({
  id: 'ch23/mc', title: 'Estimating π by sampling', duration: 8, camera: '2d',
  controls: [control('n', 'samples', 120, 20, 400, 20)],
  draw(g, { params: { n } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.35 });
    drawPolyline(g, SQUARE, COL.muted, { alpha: 0.7 });
    drawPolyline(g, CIRCLE, COL.accent, { thickness: 2 });
    let seed = 123456789;
    const next = (): number => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const inside: Pt[] = [];
    const outside: Pt[] = [];
    let hits = 0;
    for (let i = 0; i < n; i += 1) {
      const x = -S + 2 * S * next();
      const y = -S + 2 * S * next();
      const target = x * x + y * y <= S * S ? inside : outside;
      if (target === inside) hits += 1;
      target.push([x - 0.06, y], [x + 0.06, y], [x, y - 0.06], [x, y + 0.06]);
    }
    drawSegments(g, inside, COL.v, { thickness: 2 });
    drawSegments(g, outside, COL.muted, { thickness: 1, alpha: 0.5 });
    const estimate = (4 * hits) / n;
    addLabel(g, `π ≈ ${estimate.toFixed(3)}  (${n} samples)`, [-5.6, 5.6], css(COL.v), { fontSize: 30 });
    addLabel(g, `inside / total = ${hits}/${n}`, [-5.6, 4.8], css(COL.muted), { fontSize: 26 });
  },
});
