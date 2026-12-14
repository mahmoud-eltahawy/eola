import * as THREE from 'three';
import { COL } from '~/core/colors';
import { clamp } from '~/core/math';
import { advance, finish, replay as replayClock, startClock, statusOf, toggle, type Clock, type StageStatus } from './clock';
import { err, ok, type Result } from '~/core/result';
import type { G, ParamValues, Scene } from './types';

const HALF_HEIGHT = 8;

/**
 * Half-extents of the 2D ortho view for a given aspect ratio: the ±HALF_HEIGHT authoring box
 * always fits, so a scene drawn within ±8 is visible on every screen shape (a narrow column
 * shows more vertically instead of cropping horizontally).
 */
export function viewHalfExtents(aspect: number): { readonly halfW: number; readonly halfH: number } {
  if (!(aspect > 0)) return { halfW: HALF_HEIGHT, halfH: HALF_HEIGHT };
  const halfW = Math.max(HALF_HEIGHT, HALF_HEIGHT * aspect);
  return { halfW, halfH: halfW / aspect };
}

interface Orbit { theta: number; phi: number; radius: number }
interface SavedView { readonly panX: number; readonly panY: number; readonly zoom: number; readonly orbit: Orbit }
interface Drag {
  readonly x: number; readonly y: number; readonly camX: number; readonly camY: number;
  readonly theta: number; readonly phi: number; readonly at: number; moved: boolean;
}
const defaultOrbit = (): Orbit => ({ theta: Math.PI / 4, phi: Math.PI / 3, radius: 10 });

/** Callbacks the UI gives the stage. */
export interface StageHooks {
  readonly onError: (message: string) => void;
  readonly onStatus: (status: StageStatus) => void;
}

/**
 * Owns the WebGL renderer, cameras, render loop and pointer interaction.
 * The UI only calls `setScene`, `setParams`, `resize` and `dispose`.
 */
export class Stage {
  /** Fails (as a value) when WebGL is unavailable. */
  static create(canvas: HTMLCanvasElement, host: HTMLElement, hooks: StageHooks): Result<Stage, string> {
    try {
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
      return ok(new Stage(renderer, canvas, host, hooks));
    } catch (e: unknown) {
      return err(e instanceof Error ? e.message : String(e));
    }
  }

  readonly #renderer: THREE.WebGLRenderer;
  readonly #canvas: HTMLCanvasElement;
  readonly #host: HTMLElement;
  readonly #hooks: StageHooks;
  readonly #reducedMotion: boolean;
  readonly #done = new Set<string>();
  readonly #scene = new THREE.Scene();
  readonly #cam2 = new THREE.OrthographicCamera(-HALF_HEIGHT, HALF_HEIGHT, HALF_HEIGHT, -HALF_HEIGHT, 0.1, 100);
  readonly #cam3 = new THREE.PerspectiveCamera(50, 1, 0.1, 2000);
  readonly #views = new Map<string, SavedView>();
  readonly #disposables = new Set<{ dispose(): void }>();
  readonly #reported = new Set<string>();
  readonly #abort = new AbortController();
  #def: Scene | undefined;
  #params: ParamValues = {};
  #orbit: Orbit = defaultOrbit();
  #clock: Clock = startClock(1, false);
  #lastStatus: StageStatus | undefined;
  #last = performance.now();
  #raf = 0;
  #drag: Drag | undefined;

  private constructor(renderer: THREE.WebGLRenderer, canvas: HTMLCanvasElement, host: HTMLElement, hooks: StageHooks) {
    this.#renderer = renderer;
    this.#canvas = canvas;
    this.#host = host;
    this.#hooks = hooks;
    this.#reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(COL.bg);
    this.#cam2.position.set(0, 0, 10);
    this.#cam2.lookAt(0, 0, 0);
    this.resize();
    this.#wire();
    this.#raf = requestAnimationFrame(this.#tick);
  }

  setScene(def: Scene): void {
    if (this.#def?.id === def.id) return;
    this.#saveView();
    this.#def = def;
    this.#restoreView(def.id);
    // Each animation plays once. Interactive scenes (sliders), scenes already seen, and reduced-motion users get the final frame.
    const animate = !this.#reducedMotion && def.controls.length === 0 && !this.#done.has(def.id);
    this.#clock = startClock(def.duration, animate);
    this.#emit();
  }

  /** Play the current scene again from the start. */
  replay(): void {
    if (this.#def === undefined) return;
    this.#clock = replayClock(this.#clock);
    this.#emit();
  }

  /** Jump to the end of the current animation; the scene counts as watched and never replays by itself. */
  skip(): void {
    const def = this.#def;
    if (def === undefined || this.#clock.finished) return;
    this.#done.add(def.id);
    this.#clock = finish(this.#clock);
    this.#emit();
  }

  setParams(params: ParamValues): void {
    this.#params = params;
  }

  resize(): void {
    const w = this.#host.clientWidth;
    const h = this.#host.clientHeight;
    if (w === 0 || h === 0) return;
    this.#renderer.setSize(w, h, false);
    const a = w / h;
    const { halfW, halfH } = viewHalfExtents(a);
    this.#cam2.left = -halfW;
    this.#cam2.right = halfW;
    this.#cam2.top = halfH;
    this.#cam2.bottom = -halfH;
    this.#cam2.updateProjectionMatrix();
    this.#cam3.aspect = a;
    this.#cam3.updateProjectionMatrix();
  }

  dispose(): void {
    cancelAnimationFrame(this.#raf);
    this.#abort.abort();
    this.#clearFrame();
    this.#renderer.dispose();
  }

  // ---- frame loop -------------------------------------------------------------------------

  readonly #tick = (now: number): void => {
    const dt = Math.max(0, Math.min((now - this.#last) / 1000, 0.1)); // never negative
    this.#last = now;
    const def = this.#def;
    if (def !== undefined) {
      const wasFinished = this.#clock.finished;
      this.#clock = advance(this.#clock, dt);
      if (!wasFinished && this.#clock.finished) this.#done.add(def.id);
    }
    this.#render();
    this.#emit();
    this.#raf = requestAnimationFrame(this.#tick);
  };

  #clearFrame(): void {
    this.#scene.clear();
    for (const d of this.#disposables) d.dispose();
    this.#disposables.clear();
  }

  #graphics(): G {
    return {
      scene: this.#scene,
      size: { width: this.#host.clientWidth, height: this.#host.clientHeight },
      track: (...resources) => { for (const r of resources) this.#disposables.add(r); },
      report: (message) => { this.#reportOnce(message); },
    };
  }

  #reportOnce(message: string): void {
    if (this.#reported.has(message)) return;
    this.#reported.add(message);
    this.#hooks.onError(message);
  }

  #emit(): void {
    const s = statusOf(this.#clock);
    const last = this.#lastStatus;
    if (last?.phase === s.phase && Math.abs(last.fraction - s.fraction) < 0.004) return;
    this.#lastStatus = s;
    this.#hooks.onStatus(s);
  }

  /** Click: pause / resume while playing; replay once finished (interactive scenes ignore clicks). */
  #click(): void {
    const def = this.#def;
    if (def === undefined) return;
    if (this.#clock.finished) {
      if (def.controls.length === 0) this.replay();
      return;
    }
    this.#clock = toggle(this.#clock);
    this.#emit();
  }

  #render(): void {
    const def = this.#def;
    const camera = def?.camera === '3d' ? this.#cam3 : this.#cam2;
    if (camera === this.#cam3) {
      const { theta, phi, radius } = this.#orbit;
      this.#cam3.position.set(radius * Math.sin(phi) * Math.sin(theta), radius * Math.cos(phi), radius * Math.sin(phi) * Math.cos(theta));
      this.#cam3.lookAt(0, 0, 0);
    }
    this.#clearFrame();
    if (def !== undefined) {
      try {
        def.draw(this.#graphics(), { t: this.#clock.t, duration: def.duration, params: this.#params });
      } catch (e: unknown) {
        this.#reportOnce(`${def.id}: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
    this.#renderer.render(this.#scene, camera);
  }

  // ---- per-scene camera memory --------------------------------------------------------------

  #saveView(): void {
    if (this.#def === undefined) return;
    this.#views.set(this.#def.id, {
      panX: this.#cam2.position.x, panY: this.#cam2.position.y, zoom: this.#cam2.zoom, orbit: { ...this.#orbit },
    });
  }

  #restoreView(id: string): void {
    const saved = this.#views.get(id);
    this.#cam2.position.x = saved?.panX ?? 0;
    this.#cam2.position.y = saved?.panY ?? 0;
    this.#cam2.zoom = saved?.zoom ?? 1;
    this.#cam2.updateProjectionMatrix();
    this.#orbit = saved === undefined ? defaultOrbit() : { ...saved.orbit };
  }

  // ---- pointer interaction: drag = pan/orbit, Ctrl+wheel = zoom, double-click = reset, click = pause ----

  #wire(): void {
    const { signal } = this.#abort;
    const c = this.#canvas;

    c.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { c.setPointerCapture(e.pointerId); } catch { /* capture can fail for synthetic events */ }
      this.#drag = {
        x: e.clientX, y: e.clientY, camX: this.#cam2.position.x, camY: this.#cam2.position.y,
        theta: this.#orbit.theta, phi: this.#orbit.phi, at: performance.now(), moved: false,
      };
      c.style.cursor = 'grabbing';
    }, { signal });

    c.addEventListener('pointermove', (e) => {
      const drag = this.#drag;
      if (drag === undefined) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) > 4) drag.moved = true;
      if (this.#def?.camera === '3d') {
        this.#orbit.theta = drag.theta - dx * 0.008;
        this.#orbit.phi = clamp(drag.phi + dy * 0.008, 0.15, Math.PI - 0.15);
      } else {
        const worldPerPixel = ((2 * HALF_HEIGHT) / this.#host.clientHeight) / this.#cam2.zoom;
        this.#cam2.position.x = drag.camX - dx * worldPerPixel;
        this.#cam2.position.y = drag.camY + dy * worldPerPixel;
      }
    }, { signal });

    const end = (allowClick: boolean): void => {
      const drag = this.#drag;
      if (drag === undefined) return;
      this.#drag = undefined;
      c.style.cursor = '';
      if (allowClick && !drag.moved && performance.now() - drag.at < 400) this.#click();
    };
    c.addEventListener('pointerup', () => { end(true); }, { signal });
    c.addEventListener('pointercancel', () => { end(false); }, { signal });

    c.addEventListener('wheel', (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      if (this.#def?.camera === '3d') {
        this.#orbit.radius = clamp(this.#orbit.radius + e.deltaY * 0.01, 2, 40);
      } else {
        this.#cam2.zoom = clamp(this.#cam2.zoom * Math.exp(-e.deltaY * 0.001), 0.25, 4);
        this.#cam2.updateProjectionMatrix();
      }
    }, { passive: false, signal });

    c.addEventListener('dblclick', () => {
      if (this.#def?.camera === '3d') this.#orbit = defaultOrbit();
      else {
        this.#cam2.position.set(0, 0, 10);
        this.#cam2.zoom = 1;
        this.#cam2.updateProjectionMatrix();
      }
    }, { signal });
  }
}
