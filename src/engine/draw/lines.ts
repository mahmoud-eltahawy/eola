import * as THREE from 'three';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { COL } from '~/core/colors';
import type { G, Pt } from '../types';
import { v3 } from './vector';

export interface LineOpts {
  readonly thickness?: number;
  readonly extent?: number;
  readonly alpha?: number;
  readonly dashed?: boolean;
  readonly dashSize?: number;
  readonly gapSize?: number;
  /** Background furniture (axes, grids): exempt from the ±8 scene-bounds check. */
  readonly background?: boolean;
}

const markBackground = (o: THREE.Object3D, opts: LineOpts): void => {
  if (opts.background === true) o.userData['infinite'] = true;
};

/** Very long constant-pixel-width line through `point` along `direction`. */
export function drawInfiniteLine(g: G, point: Pt, direction: Pt, color: number, opts: LineOpts = {}): void {
  const dir = v3(direction);
  if (dir.lengthSq() === 0) return;
  dir.normalize();
  const p = v3(point);
  const extent = opts.extent ?? 1e4;
  const a = p.clone().addScaledVector(dir, -extent);
  const b = p.clone().addScaledVector(dir, extent);

  const geo = new LineGeometry();
  geo.setPositions([a.x, a.y, a.z, b.x, b.y, b.z]);
  const mat = new LineMaterial({
    color,
    linewidth: opts.thickness ?? 1.5,
    worldUnits: false,
    transparent: true,
    opacity: opts.alpha ?? 1,
    depthTest: false,
    depthWrite: false,
    dashed: opts.dashed ?? false,
    dashSize: opts.dashSize ?? 0.15,
    gapSize: opts.gapSize ?? 0.1,
  });
  mat.resolution.set(g.size.width || 1, g.size.height || 1);
  const line = new Line2(geo, mat);
  if (opts.dashed === true) line.computeLineDistances();
  line.frustumCulled = false;
  line.userData['infinite'] = true;
  g.scene.add(line);
  g.track(geo, mat);
}

export function drawAxes(g: G, opts: LineOpts & { readonly threeD?: boolean } = {}): void {
  const base: LineOpts = { thickness: opts.thickness ?? 2, extent: opts.extent ?? 1e4, ...(opts.alpha === undefined ? {} : { alpha: opts.alpha }) };
  drawInfiniteLine(g, [0, 0, 0], [1, 0, 0], COL.x, base);
  drawInfiniteLine(g, [0, 0, 0], [0, 1, 0], COL.y, base);
  if (opts.threeD === true) drawInfiniteLine(g, [0, 0, 0], [0, 0, 1], COL.z, base);
}

function material(color: number, opts: LineOpts): THREE.LineBasicMaterial {
  const common = { color, transparent: true, opacity: opts.alpha ?? 1 };
  return opts.dashed === true
    ? new THREE.LineDashedMaterial({ ...common, dashSize: opts.dashSize ?? 0.15, gapSize: opts.gapSize ?? 0.1 })
    : new THREE.LineBasicMaterial(common);
}

/** Connected path through `points`. */
export function drawPolyline(g: G, points: readonly Pt[], color: number, opts: LineOpts = {}): void {
  const geo = new THREE.BufferGeometry().setFromPoints(points.map(v3));
  const mat = material(color, opts);
  const line = new THREE.Line(geo, mat);
  if (opts.dashed === true) line.computeLineDistances();
  markBackground(line, opts);
  g.scene.add(line);
  g.track(geo, mat);
}

/** Disconnected segments: points = [a0, b0, a1, b1, ...]. One draw call. */
export function drawSegments(g: G, points: readonly Pt[], color: number, opts: LineOpts = {}): void {
  const geo = new THREE.BufferGeometry().setFromPoints(points.map(v3));
  const mat = material(color, opts);
  const lines = new THREE.LineSegments(geo, mat);
  if (opts.dashed === true) lines.computeLineDistances();
  markBackground(lines, opts);
  g.scene.add(lines);
  g.track(geo, mat);
}
