import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

/** The ellipse's longest and shortest radii are the singular values σ₁ ≥ σ₂. */
export default defineScene({
  id: 'ch07/svdexplorer', title: 'القيم الفردية · Singular values', duration: 10, camera: '2d',
  controls: [control('a', 'a', 2), control('b', 'b', 1), control('c', 'c', 1), control('d', 'd', 2)],
  draw(g, { params: { a, b, c, d } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.3 });
    let max: { r: number; p: Pt } = { r: 0, p: [1, 0] };
    let min: { r: number; p: Pt } = { r: Infinity, p: [1, 0] };
    const ellipse: Pt[] = [];
    for (let i = 0; i <= 64; i++) {
      const th = (i / 64) * Math.PI * 2;
      const p: Pt = [a * Math.cos(th) + b * Math.sin(th), c * Math.cos(th) + d * Math.sin(th)];
      ellipse.push(p);
      const r = Math.hypot(p[0], p[1]);
      if (r > max.r) max = { r, p };
      if (r < min.r) min = { r, p };
    }
    drawPolyline(g, ellipse, COL.accent, { alpha: 0.95 });
    drawVector3(g, [0, 0], max.p, COL.x, { headLength: 0.2 });
    drawVector3(g, [0, 0], min.p, COL.y, { headLength: 0.2 });
    addLabel(g, `σ₁ = ${max.r.toFixed(2)}`, [max.p[0] + 0.4, max.p[1] + 0.4], css(COL.x), { fontSize: 38, scale: [2.2, 0.6] });
    addLabel(g, `σ₂ = ${min.r.toFixed(2)}`, [min.p[0] + 0.4, min.p[1] - 0.4], css(COL.y), { fontSize: 38, scale: [2.2, 0.6] });
  },
});
