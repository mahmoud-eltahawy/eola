import { describe, expect, test } from 'bun:test';
import * as THREE from 'three';
import type { G } from '~/engine/types';
import scene from './numberLine';

// Labels need a 2D canvas, which Bun has no DOM for: a null context makes them report-and-skip.
if (!('document' in globalThis)) {
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: { createElement: (): unknown => ({ width: 0, height: 0, getContext: (): null => null }) },
  });
}

const fakeG = (scene3: THREE.Scene, reports: string[]): G => ({
  scene: scene3,
  camera: '2d',
  size: { width: 800, height: 600 },
  dpr: 1,
  track: () => { /* the test frame is thrown away, nothing to free */ },
  texture: (_key, make) => make(),
  report: (m) => { reports.push(m); },
});

/** Number of arrows (drawVector3 groups) in the frame at time `t`. */
const arrowsAt = (t: number): number => {
  const scene3 = new THREE.Scene();
  scene.draw(fakeG(scene3, []), { t, duration: 9, params: {} });
  return scene3.children.filter((c) => c instanceof THREE.Group).length;
};

describe('ch01/numberLine', () => {
  test('draws the two displacements being added, then the resultant', () => {
    expect(arrowsAt(0.5)).toBe(0);
    expect(arrowsAt(2.5)).toBe(1); // the 2-step
    expect(arrowsAt(4)).toBe(2);   // then the 5-step from its tip
    expect(arrowsAt(7)).toBe(3);   // and the direct 7
  });
});
