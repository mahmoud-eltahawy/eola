import * as THREE from 'three';
import { COL } from '~/core/colors';
import type { Mat2 } from '~/core/math';
import type { G, Pt } from '../types';
import { drawSegments } from './lines';

const VERT = `
varying vec3 vWorldPos;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const FRAG = `
precision highp float;
varying vec3 vWorldPos;
uniform vec3 uMinorColor; uniform vec3 uMajorColor; uniform vec3 uAxisHColor; uniform vec3 uAxisVColor;
uniform float uMinorStep; uniform float uMajorStep; uniform float uOpacity;
uniform float uFadeStart; uniform float uFadeEnd; uniform int uPlane; uniform float uShowAxes;

float gridLine(vec2 coord, float step) {
  vec2 g = coord / step;
  vec2 d = fwidth(g);
  vec2 a = abs(fract(g - 0.5) - 0.5) / d;
  return 1.0 - min(min(a.x, a.y), 1.0);
}
void main() {
  vec2 coord;
  if (uPlane == 0) coord = vWorldPos.xy; else if (uPlane == 1) coord = vWorldPos.xz; else coord = vWorldPos.yz;
  float minor = gridLine(coord, uMinorStep);
  float major = gridLine(coord, uMajorStep);
  vec2 fw = fwidth(coord);
  float axisH = 0.0, axisV = 0.0;
  if (uShowAxes > 0.5) {
    axisH = 1.0 - min(abs(coord.y) / (fw.y * 1.5), 1.0);
    axisV = 1.0 - min(abs(coord.x) / (fw.x * 1.5), 1.0);
  }
  vec3 color = uMinorColor; float alpha = minor * 0.3;
  color = mix(color, uMajorColor, major); alpha = max(alpha, major * 0.65);
  color = mix(color, uAxisHColor, axisH); alpha = max(alpha, axisH * 0.9);
  color = mix(color, uAxisVColor, axisV); alpha = max(alpha, axisV * 0.9);
  float fade = 1.0 - smoothstep(uFadeStart, uFadeEnd, length(vWorldPos));
  float a = alpha * uOpacity * fade;
  if (a < 0.005) discard;
  gl_FragColor = vec4(color, a);
}`;

type Plane = 'xy' | 'xz' | 'yz';
const PLANES: Readonly<Record<Plane, { readonly id: number; readonly h: number; readonly v: number }>> = {
  xy: { id: 0, h: COL.x, v: COL.y },
  xz: { id: 1, h: COL.x, v: COL.z },
  yz: { id: 2, h: COL.y, v: COL.z },
};

export interface GridOpts {
  readonly plane?: Plane;
  readonly alpha?: number;
  readonly fade?: boolean;
  readonly minorStep?: number;
}

/** Infinite shader grid on the xy / xz / yz plane. */
export function drawGrid(g: G, opts: GridOpts = {}): void {
  const plane = opts.plane ?? 'xy';
  const P = PLANES[plane];
  const minorStep = opts.minorStep ?? 1;
  const fade = opts.fade === true;
  const geo = new THREE.PlaneGeometry(1e5, 1e5);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uMinorColor: { value: new THREE.Color(COL.grid) },
      uMajorColor: { value: new THREE.Color(COL.gridMajor) },
      uAxisHColor: { value: new THREE.Color(P.h) },
      uAxisVColor: { value: new THREE.Color(P.v) },
      uMinorStep: { value: minorStep },
      uMajorStep: { value: minorStep * 5 },
      uOpacity: { value: opts.alpha ?? 0.7 },
      uFadeStart: { value: fade ? 15 : 1e6 },
      uFadeEnd: { value: fade ? 40 : 1e7 },
      uPlane: { value: P.id },
      uShowAxes: { value: 1 },
    },
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  if (plane === 'xz') mesh.rotation.x = -Math.PI / 2;
  else if (plane === 'yz') mesh.rotation.y = Math.PI / 2;
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  mesh.userData['infinite'] = true;
  g.scene.add(mesh);
  g.track(geo, mat);
}

/** The plane's grid after applying `m` (columns (a,c) and (b,d)). */
export function drawTransformedGrid(g: G, m: Mat2, range = 10): void {
  const P = (x: number, y: number): Pt => [m[0] * x + m[1] * y, m[2] * x + m[3] * y, 0];
  const minor: Pt[] = [];
  const major: Pt[] = [];
  for (let k = -range; k <= range; k++) {
    (k % 5 === 0 ? major : minor).push(P(k, -range), P(k, range), P(-range, k), P(range, k));
  }
  drawSegments(g, minor, COL.gridMinorLine, { background: true });
  drawSegments(g, major, COL.gridMajorLine, { background: true });
  drawSegments(g, [P(-range, 0), P(range, 0)], COL.x, { background: true });
  drawSegments(g, [P(0, -range), P(0, range)], COL.y, { background: true });
}
