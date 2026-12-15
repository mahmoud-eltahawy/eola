import * as THREE from 'three';
import { COL, css } from '~/core/colors';
import { viewHalfExtents } from '~/engine/view';
import type { Freeable, G, Scene } from '~/engine/types';
import { CAPTION, cellHeight, cellWidth, columnWidth, compositeSize, DESKTOP, GAP, HEADER, TIMESTAMPS, VIEWPORTS, type Viewport } from './layout';

/**
 * Browser half of the visual-regression harness (`scripts/visual.ts` bundles this file with a
 * generated registry of every scene). It renders one scene at three timestamps in both a desktop
 * and a mobile viewport, composites the frames on a single 2D canvas, and leaves that canvas on the
 * page for Firefox's `--screenshot` to capture.
 */

export interface VisualScene {
  readonly source: string;
  readonly scene: Scene;
}

function defaults(scene: Scene): Readonly<Record<string, number>> {
  const params: Record<string, number> = {};
  for (const c of scene.controls) params[c.id] = c.value;
  return params;
}

function cameraFor(scene: Scene, aspect: number): THREE.Camera {
  if (scene.camera === '3d') {
    const theta = Math.PI / 4;
    const phi = Math.PI / 3;
    const radius = 10;
    const cam = new THREE.PerspectiveCamera(50, aspect, 0.1, 2000);
    cam.position.set(
      radius * Math.sin(phi) * Math.sin(theta),
      radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.cos(theta),
    );
    cam.lookAt(0, 0, 0);
    return cam;
  }
  const { halfW, halfH } = viewHalfExtents(aspect);
  const cam = new THREE.OrthographicCamera(-halfW, halfW, halfH, -halfH, 0.1, 100);
  cam.position.set(0, 0, 10);
  cam.lookAt(0, 0, 0);
  return cam;
}

interface FrameTarget {
  readonly ctx: CanvasRenderingContext2D;
  readonly x: number;
  readonly y: number;
  readonly viewport: Viewport;
}

export function run(scenes: readonly VisualScene[]): void {
  const wanted = new URLSearchParams(location.search).get('scene') ?? '';
  const entry = scenes.find((s) => s.source === wanted);
  if (entry === undefined) {
    document.body.textContent = `unknown scene: ${wanted}`;
    return;
  }

  const { width, height } = compositeSize();
  const out = document.createElement('canvas');
  out.width = width;
  out.height = height;
  const ctx = out.getContext('2d');
  if (ctx === null) {
    document.body.textContent = '2D canvas context unavailable';
    return;
  }
  document.body.append(out);
  ctx.fillStyle = css(COL.bg);
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.fillStyle = css(COL.text);
  ctx.font = '600 18px monospace';
  ctx.textBaseline = 'top';
  ctx.fillText(`${entry.source} · t = ${TIMESTAMPS.map((f) => (f * entry.scene.duration).toFixed(2)).join(' / ')}`, 4, 6);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setClearColor(COL.bg);
  renderer.domElement.style.position = 'fixed';
  renderer.domElement.style.left = '-10000px';
  document.body.append(renderer.domElement);

  const reports: string[] = [];
  VIEWPORTS.forEach((viewport, column) => {
    TIMESTAMPS.forEach((fraction, row) => {
      const columnX = column === 0 ? 0 : columnWidth(DESKTOP) + GAP;
      const x = columnX + row * (cellWidth(viewport) + GAP);
      const y = HEADER + row * (cellHeight(viewport) + CAPTION);
      ctx.fillStyle = css(COL.muted);
      ctx.font = '12px monospace';
      ctx.fillText(
        `${viewport.name} ${viewport.width}×${viewport.height} · t=${(fraction * entry.scene.duration).toFixed(2)}`,
        x,
        y,
      );
      const target: FrameTarget = { ctx, x, y: y + CAPTION, viewport };
      reports.push(...frame(renderer, entry.scene, fraction * entry.scene.duration, target));
    });
  });

  if (reports.length > 0) {
    ctx.fillStyle = '#e06c75';
    ctx.font = '600 14px monospace';
    ctx.fillText(`reports: ${reports.slice(0, 3).join(' | ')}`, 4, out.height - 18);
  }
  renderer.dispose();
}

function frame(renderer: THREE.WebGLRenderer, scene: Scene, t: number, target: FrameTarget): readonly string[] {
  const { width, height } = target.viewport;
  renderer.setSize(width, height, false);
  const scene3 = new THREE.Scene();
  const tracked: Freeable[] = [];
  const reports: string[] = [];
  const g: G = {
    scene: scene3,
    camera: scene.camera,
    size: { width, height },
    dpr: 1,
    track: (...resources) => {
      for (const r of resources) tracked.push(r);
    },
    texture: (_key, make) => {
      const tex = make();
      if (tex !== undefined) tracked.push(tex);
      return tex;
    },
    report: (message) => reports.push(message),
  };
  try {
    scene.draw(g, { t, duration: scene.duration, params: defaults(scene) });
    renderer.render(scene3, cameraFor(scene, width / height));
    target.ctx.drawImage(
      renderer.domElement,
      0, 0, width, height,
      target.x, target.y, cellWidth(target.viewport), cellHeight(target.viewport),
    );
  } catch (e: unknown) {
    reports.push(`${scene.id}: ${e instanceof Error ? e.message : String(e)}`);
  } finally {
    scene3.clear();
    for (const r of tracked) r.dispose();
  }
  return reports;
}
