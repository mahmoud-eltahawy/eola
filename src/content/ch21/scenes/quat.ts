import { COL, css } from '~/core/colors';
import { addLabel, drawAxes, drawGrid, drawVector3 } from '~/engine/draw';
import { control, defineScene } from '~/engine/scene';

type V3 = readonly [number, number, number];
const AXIS: V3 = [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)];
const V: V3 = [2.2, 0, 0];

const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

const rotate = (v: V3, axis: V3, angle: number): V3 => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const k = cross(axis, v);
  const d = dot(axis, v);
  return [
    v[0] * c + k[0] * s + axis[0] * d * (1 - c),
    v[1] * c + k[1] * s + axis[1] * d * (1 - c),
    v[2] * c + k[2] * s + axis[2] * d * (1 - c),
  ];
};

export default defineScene({
  id: 'ch21/quat', title: 'A unit quaternion is a rotation', duration: 9, camera: '3d',
  controls: [control('deg', 'angle', 60, 0, 360, 15)],
  draw(g, { params: { deg } }) {
    drawGrid(g, { plane: 'xz', alpha: 0.4 });
    drawAxes(g, { threeD: true, alpha: 0.4 });
    const a = (deg * Math.PI) / 180;
    const half = a / 2;
    const w = Math.cos(half);
    const s = Math.sin(half);
    const q: readonly [number, number, number, number] = [w, s * AXIS[0], s * AXIS[1], s * AXIS[2]];
    const out = rotate(V, AXIS, a);
    drawVector3(g, [0, 0, 0], [AXIS[0] * 4, AXIS[1] * 4, AXIS[2] * 4], COL.accent, { alpha: 0.7 });
    drawVector3(g, [0, 0, 0], [V[0], V[1], V[2]], COL.muted, { alpha: 0.55 });
    drawVector3(g, [0, 0, 0], [out[0], out[1], out[2]], COL.v);
    addLabel(g, 'axis', [AXIS[0] * 4.4, AXIS[1] * 4.4, AXIS[2] * 4.4], css(COL.accent), { fontSize: 30 });
    addLabel(g, `q = (${q[0].toFixed(2)}, ${q[1].toFixed(2)}, ${q[2].toFixed(2)}, ${q[3].toFixed(2)})`, [-5.2, 5.2, 0], css(COL.v), { fontSize: 28 });
  },
});
