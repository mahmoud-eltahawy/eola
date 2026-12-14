import { COL, css } from '~/core/colors';
import { addLabel, addMatrixLabel } from '~/engine/draw';
import { defineScene } from '~/engine/scene';

export default defineScene({
  id: 'ch01/cs', title: 'منظور طالب علوم الحاسب', duration: 8, camera: '2d',
  draw(g, { t }) {
    addMatrixLabel(g, [[80], [1200]], [0, 1.5], css(COL.text), { rowHeight: 1.1, fontSize: 60 });
    if (t > 2) {
      addLabel(g, 'المساحة (م²)', [4, 1.95], css(COL.muted), { fontSize: 44, scale: [3, 0.75] });
      addLabel(g, 'السعر (ألف)', [4, 1.05], css(COL.muted), { fontSize: 44, scale: [3, 0.75] });
    }
  },
});
