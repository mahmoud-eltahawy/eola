import { COL, css } from '~/core/colors';
import { easeInOutCubic, lerp, progress } from '~/core/math';
import { addLabel, drawGrid, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';

const BASE = [1.5, 0.8] as const;

/** The scalar eases between keyframes and holds in between: 1 → 2 → 1/3 → -1.5. */
const RAMPS = [
  { from: 0, to: 3, a: 1, b: 2 },
  { from: 4, to: 6, a: 2, b: 1 / 3 },
  { from: 7, to: 10, a: 1 / 3, b: -1.5 },
] as const;

function scalarAt(t: number): number {
  let s = 1;
  for (const r of RAMPS) if (t >= r.from) s = lerp(r.a, r.b, easeInOutCubic(progress(t, r.from, r.to - r.from)));
  return s;
}

export default defineScene({
  id: 'ch01/scaling', title: 'ضرب متجه في عدد حقيقي · Scalar multiplication', duration: 12, camera: '2d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xy', alpha: 0.55 });
    drawVector3(g, [0, 0], BASE, COL.v);
    addLabel(g, 'v', [BASE[0] + 0.3, BASE[1] + 0.3], css(COL.v));
    const s = scalarAt(t);
    const sx = BASE[0] * s;
    const sy = BASE[1] * s;
    if (Math.hypot(sx, sy) > 0.1) drawVector3(g, [0, 0], [sx, sy], COL.scaled);
    const text = s < 0 ? `(${s.toFixed(2)})` : s.toFixed(2);
    addLabel(g, `v × ${text}`, [sx + 1, sy + 0.5], css(COL.scaled));
  },
});
