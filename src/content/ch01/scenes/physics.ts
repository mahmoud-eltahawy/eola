import { COL, css } from '~/core/colors';
import { easeOutCubic, progress } from '~/core/math';
import { addLabel, drawGrid, drawVector3 } from '~/engine/draw';
import { defineScene } from '~/engine/scene';

const DELTA = [2, 1] as const;
const COPIES = [
  { pos: [-3.5, 2.2], at: 3 },
  { pos: [4.0, -1.8], at: 4.4 },
  { pos: [-2.5, -2.6], at: 5.8 },
] as const;

export default defineScene({
  id: 'ch01/physics', title: 'منظور طالب الفيزياء', duration: 10, camera: '2d',
  draw(g, { t }) {
    drawGrid(g, { plane: 'xy', alpha: 0.4 });
    const a = easeOutCubic(progress(t, 0, 1.2));
    if (a > 0) {
      drawVector3(g, [0, 0, 0], [DELTA[0] * a, DELTA[1] * a], COL.v);
      if (a > 0.9) addLabel(g, 'v', [DELTA[0] + 0.4, DELTA[1] + 0.4], css(COL.v));
    }
    for (const c of COPIES) {
      const p = easeOutCubic(progress(t, c.at, 0.9));
      if (p > 0) drawVector3(g, c.pos, [DELTA[0] * p, DELTA[1] * p], COL.v);
    }
  },
});
