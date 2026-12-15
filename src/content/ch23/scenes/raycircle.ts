import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline, drawSegments } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const R = 2;
const CIRCLE: readonly Pt[] = Array.from({ length: 65 }, (_, i): Pt => {
  const a = (i / 64) * Math.PI * 2;
  return [Math.cos(a) * R, Math.sin(a) * R];
});

export default defineScene({
  id: 'ch23/raycircle', title: 'Ray meets circle', duration: 8, camera: '2d',
  controls: [control('y0', 'origin y', 0, -2, 2), control('dy', 'direction y', 0.4, -0.6, 0.6)],
  draw(g, { params: { y0, dy } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.4 });
    drawPolyline(g, CIRCLE, COL.accent, { thickness: 2 });
    const ox = -5;
    const tEnd = (4 - ox) / 1;
    drawSegments(g, [[ox, y0], [ox + tEnd, y0 + dy * tEnd]], COL.v, { thickness: 2 });
    const a = 1 + dy * dy;
    const b = 2 * (ox + y0 * dy);
    const c = ox * ox + y0 * y0 - R * R;
    const disc = b * b - 4 * a * c;
    if (disc >= 0) {
      const root = Math.sqrt(disc);
      for (const t of [(-b - root) / (2 * a), (-b + root) / (2 * a)]) {
        if (t < 0) continue;
        const x = ox + t;
        const y = y0 + dy * t;
        drawSegments(g, [[x - 0.15, y], [x + 0.15, y], [x, y - 0.15], [x, y + 0.15]], COL.scaled, { thickness: 3 });
      }
    }
    addLabel(g, `discriminant = ${disc.toFixed(2)}`, [-4.6, 5.6], css(COL.muted), { fontSize: 28 });
    addLabel(g, disc < 0 ? 'no hit' : disc === 0 ? 'one hit' : 'two hits', [3.2, 4.6], css(COL.scaled), { fontSize: 30 });
  },
});
