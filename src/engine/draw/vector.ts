import * as THREE from 'three';
import type { G, Pt } from '../types';

export interface VectorOpts {
  readonly headLength?: number;
  readonly headWidth?: number;
  readonly shaftRadius?: number;
  readonly alpha?: number;
}

const UP = new THREE.Vector3(0, 1, 0);
export const v3 = (p: Pt): THREE.Vector3 => new THREE.Vector3(p[0], p[1], p[2] ?? 0);

/** Arrow from `origin` along `direction` (cylinder shaft + cone head). */
export function drawVector3(g: G, origin: Pt, direction: Pt, color: number, opts: VectorOpts = {}): void {
  const o = v3(origin);
  const d = v3(direction);
  const len = d.length();
  if (len < 0.001) return;
  const dir = d.clone().normalize();

  const headLength = opts.headLength ?? Math.min(len * 0.3, 0.4);
  const headWidth = opts.headWidth ?? headLength * 0.6;
  const shaftLength = len - headLength;
  const shaftRadius = opts.shaftRadius ?? Math.max(0.008, Math.min(0.03, len * 0.012));

  const group = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, distance: number): void => {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: opts.alpha !== undefined, opacity: opts.alpha ?? 1 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(o.clone().addScaledVector(dir, distance));
    mesh.quaternion.setFromUnitVectors(UP, dir);
    group.add(mesh);
    g.track(geo, mat);
  };
  if (shaftLength > 0.001) add(new THREE.CylinderGeometry(shaftRadius, shaftRadius, shaftLength, 8, 1), shaftLength / 2);
  add(new THREE.ConeGeometry(headWidth, headLength, 12), shaftLength + headLength / 2);
  g.scene.add(group);
}
