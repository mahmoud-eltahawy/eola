import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';
import type { Pt } from '~/engine/types';

const A0 = (20 * Math.PI) / 180;
const A1 = (140 * Math.PI) / 180;
const CIRCLE: readonly Pt[] = Array.from({ length: 65 }, (_, i): Pt => {
  const a = (i / 64) * Math.PI * 2;
  return [Math.cos(a) * 2, Math.sin(a) * 2];
});

export default defineScene({
  id: 'ch21/slerp', title: 'SLERP keeps you on the circle', duration: 9, camera: '2d',
  controls: [control('t', 't', 0.4, 0, 1, 0.05)],
  draw(g, { params: { t } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.35 });
    drawPolyline(g, CIRCLE, COL.muted, { alpha: 0.35 });
    const p0: Pt = [Math.cos(A0) * 2, Math.sin(A0) * 2];
    const p1: Pt = [Math.cos(A1) * 2, Math.sin(A1) * 2];
    drawVector3(g, [0, 0], [p0[0], p0[1]], COL.x, { alpha: 0.7 });
    drawVector3(g, [0, 0], [p1[0], p1[1]], COL.y, { alpha: 0.7 });
    drawPolyline(g, [p0, p1], COL.muted, { dashed: true, alpha: 0.5 });
    const lx = (1 - t) * p0[0] + t * p1[0];
    const ly = (1 - t) * p0[1] + t * p1[1];
    const len = Math.hypot(lx, ly);
    drawVector3(g, [0, 0], [lx, ly], COL.muted, { alpha: 0.8 });
    drawVector3(g, [0, 0], [lx / len * 2, ly / len * 2], COL.v);
    addLabel(g, 'lerp', [lx + 0.2, ly + 0.3], css(COL.muted), { fontSize: 30 });
    addLabel(g, 'slerp', [lx / len * 2 + 0.3, ly / len * 2 + 0.3], css(COL.v), { fontSize: 32 });
  },
});
