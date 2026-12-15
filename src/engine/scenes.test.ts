import { describe, expect, test } from 'bun:test';
import * as THREE from 'three';
import { discoverScenes, type SceneSource } from '../../scripts/scenes';
import type { Freeable, G, ParamValues, Scene } from './types';

/**
 * Cross-scene harness:
 * 1. bounds: every scene draws without throwing at sampled times and slider extremes, and the
 *    geometry it draws stays inside the ±8 authoring box (the box guaranteed visible on every
 *    aspect ratio). Intentionally infinite objects (axes, grids) are exempt.
 * 2. dispose audit: after simulating 60 s of every scene, every geometry / material / texture a
 *    frame created has been disposed (zero leaks).
 */

// Bun has no DOM. Labels get a stub canvas with a no-op 2D context, so they still allocate real
// three.js textures (which the audit can watch) without touching pixels.
interface StubContext {
  font: string;
  fillStyle: string;
  strokeStyle: string;
  textAlign: string;
  textBaseline: string;
  lineWidth: number;
  lineCap: string;
  fillText: () => void;
  beginPath: () => void;
  moveTo: () => void;
  lineTo: () => void;
  stroke: () => void;
  scale: () => void;
}

const stubCtx: StubContext = {
  font: '', fillStyle: '', strokeStyle: '', textAlign: 'center', textBaseline: 'middle',
  lineWidth: 1, lineCap: 'butt',
  fillText: () => undefined, beginPath: () => undefined, moveTo: () => undefined,
  lineTo: () => undefined, stroke: () => undefined, scale: () => undefined,
};

Object.defineProperty(globalThis, 'document', {
  configurable: true,
  value: {
    createElement: (): unknown => ({ width: 0, height: 0, getContext: (kind: string): StubContext | null => (kind === '2d' ? stubCtx : null) }),
  },
});

interface Frame {
  readonly g: G;
  readonly root: THREE.Scene;
  readonly tracked: Freeable[];
  readonly reports: string[];
}

function newFrame(scene: Scene): Frame {
  const root = new THREE.Scene();
  const tracked: Freeable[] = [];
  const reports: string[] = [];
  const g: G = {
    scene: root,
    camera: scene.camera,
    size: { width: 1280, height: 800 },
    dpr: 1,
    track: (...resources) => { for (const r of resources) tracked.push(r); },
    texture: (_key, make) => {
      const tex = make();
      if (tex !== undefined) tracked.push(tex);
      return tex;
    },
    report: (message) => reports.push(message),
  };
  return { g, root, tracked, reports };
}

function defaultParams(scene: Scene): ParamValues {
  const params: Record<string, number> = {};
  for (const c of scene.controls) params[c.id] = c.value;
  return params;
}

/** Every (time, params) combination a scene is exercised at. */
function samples(scene: Scene): readonly { readonly t: number; readonly params: ParamValues }[] {
  const base = defaultParams(scene);
  const out: { t: number; params: ParamValues }[] = [];
  for (const f of [0, 0.25, 0.5, 0.75, 1]) out.push({ t: f * scene.duration, params: base });
  for (const c of scene.controls) {
    for (const value of [c.min, c.max]) out.push({ t: scene.duration * 0.5, params: { ...base, [c.id]: value } });
  }
  return out;
}

/** Draw once; returns the error message if the scene threw (the stage likewise turns it into a report). */
function draw(scene: Scene, t: number, params: ParamValues, frame: Frame): string | undefined {
  try {
    scene.draw(frame.g, { t, duration: scene.duration, params });
    return undefined;
  } catch (e: unknown) {
    return e instanceof Error ? e.message : String(e);
  }
}

// ---- bounds ----------------------------------------------------------------------------------

const BOX = 8;
const TOLERANCE = 1e-6;
/** Objects larger than this are deliberately infinite (axes, shader grids) and are exempt. */
const INFINITE_EXTENT = 32;

const DRAWABLE = [THREE.Mesh, THREE.Line, THREE.Points, THREE.Sprite] as const;

const isDrawable = (o: THREE.Object3D): o is THREE.Mesh | THREE.Line | THREE.Points | THREE.Sprite =>
  DRAWABLE.some((kind) => o instanceof kind);

/** Bounds violations of the finite geometry in the frame, as human-readable strings. */
function boundsViolations(root: THREE.Scene): readonly string[] {
  root.updateMatrixWorld(true);
  const out: string[] = [];
  root.traverse((o) => {
    if (!isDrawable(o)) return;
    if (o.userData['infinite'] === true) return; // intentionally spans the view (axes, grids)
    const box = new THREE.Box3().setFromObject(o);
    if (box.isEmpty()) return;
    const size = box.getSize(new THREE.Vector3());
    if (!Number.isFinite(size.x) || !Number.isFinite(size.y)) return;
    if (size.x > INFINITE_EXTENT || size.y > INFINITE_EXTENT) return; // infinite line / grid
    const outside = (v: number): boolean => v < -BOX - TOLERANCE || v > BOX + TOLERANCE;
    if (outside(box.min.x) || outside(box.max.x) || outside(box.min.y) || outside(box.max.y)) {
      out.push(`${o.type} x∈[${box.min.x.toFixed(2)}, ${box.max.x.toFixed(2)}] y∈[${box.min.y.toFixed(2)}, ${box.max.y.toFixed(2)}]`);
    }
  });
  return out;
}

// ---- dispose audit ---------------------------------------------------------------------------

type Resource = THREE.BufferGeometry | THREE.Material | THREE.Texture;

/** Every per-frame resource: sprite geometries are shared singletons, so they are skipped. */
function resourcesOf(root: THREE.Scene): readonly Resource[] {
  const out = new Set<Resource>();
  root.traverse((o) => {
    if (!isDrawable(o)) return;
    if (!(o instanceof THREE.Sprite)) out.add(o.geometry);
    const materials = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of materials) {
      out.add(m);
      for (const value of Object.values(m)) if (value instanceof THREE.Texture) out.add(value);
    }
  });
  return [...out];
}

/** Listen for `dispose` on each resource; returns the set that actually got disposed. */
function watchDisposal(resources: readonly Resource[]): Set<Resource> {
  const disposed = new Set<Resource>();
  for (const r of resources) r.addEventListener('dispose', () => { disposed.add(r); });
  return disposed;
}

/** One frame of the soak: draw, collect, clear + dispose, and report what leaked. */
function soakFrame(source: string, scene: Scene, t: number, params: ParamValues): readonly string[] {
  const frame = newFrame(scene);
  const thrown = draw(scene, t, params, frame);
  if (thrown !== undefined) return [`${source}: threw at t=${t.toFixed(2)}: ${thrown}`];
  const resources = resourcesOf(frame.root);
  const disposed = watchDisposal(resources);
  frame.root.clear();
  for (const r of frame.tracked) r.dispose();
  return resources.filter((r) => !disposed.has(r)).map((r) => `${source}: leaked ${r.type} at t=${t.toFixed(2)}`);
}

// ---- tests -----------------------------------------------------------------------------------

const scenes: readonly SceneSource[] = await discoverScenes();

describe('scene bounds', () => {
  for (const { source, scene } of scenes) {
    test(`${source}: draws without throwing and stays inside ±8`, () => {
      const problems: string[] = [];
      for (const { t, params } of samples(scene)) {
        const frame = newFrame(scene);
        const thrown = draw(scene, t, params, frame);
        if (thrown !== undefined) problems.push(`threw at t=${t.toFixed(2)}: ${thrown}`);
        // The ±8 box is a guarantee of the 2D ortho camera; 3D scenes have a perspective view.
        else if (scene.camera === '2d') problems.push(...boundsViolations(frame.root).map((v) => `t=${t.toFixed(2)}: ${v}`));
      }
      expect(problems).toEqual([]);
    });
  }
});

describe('dispose audit (60 s soak)', () => {
  for (const { source, scene } of scenes) {
    test(`${source}: no leaked geometry/material/texture after 60 s`, () => {
      const schedule = samples(scene);
      const problems: string[] = [];
      // 60 simulated seconds at 4 fps (240 frames), cycling through times and slider extremes.
      for (let i = 0; i < 240 && problems.length === 0; i += 1) {
        const s = schedule[i % schedule.length];
        if (s === undefined) break;
        problems.push(...soakFrame(source, scene, s.t, s.params));
      }
      expect(problems).toEqual([]);
    }, 120_000);
  }
});
