import { COL, css } from '~/core/colors';
import { addLabel, drawGrid, drawPolyline, drawSegments } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';

const W = 6;
const H = 4;
const SCREEN: readonly (readonly [number, number])[] = [[0, 0], [W, 0], [W, H], [0, H], [0, 0]];

export default defineScene({
  id: 'ch18/ndc', title: 'NDC to the screen', duration: 8, camera: '2d',
  controls: [control('nx', 'ndc x', 0, -1, 1, 0.25), control('ny', 'ndc y', 0, -1, 1, 0.25)],
  draw(g, { params: { nx, ny } }) {
    drawGrid(g, { plane: 'xy', alpha: 0.4 });
    drawPolyline(g, SCREEN.map(([x, y]): readonly [number, number] => [x - 3, y - 2]), COL.muted, { alpha: 0.8 });
    const sx = ((nx + 1) / 2) * W - 3;
    const sy = ((1 - ny) / 2) * H - 2;
    drawSegments(g, [[sx - 0.2, sy], [sx + 0.2, sy], [sx, sy - 0.2], [sx, sy + 0.2]], COL.v, { thickness: 3 });
    addLabel(g, `ndc = (${nx.toFixed(2)}, ${ny.toFixed(2)})`, [-3.2, 3.2], css(COL.accent), { fontSize: 30 });
    addLabel(g, `screen = (${sx.toFixed(2)}, ${sy.toFixed(2)})`, [sx + 0.4, sy + 0.6], css(COL.v), { fontSize: 28 });
    addLabel(g, 'NDC (0,0) is the centre', [-1.2, -3.2], css(COL.muted), { fontSize: 28 });
  },
});
