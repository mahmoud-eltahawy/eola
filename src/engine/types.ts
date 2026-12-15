import type * as THREE from 'three';

/** A point: 2D or 3D (z defaults to 0). */
export type Pt = readonly [x: number, y: number, z?: number];
export type CameraKind = '2d' | '3d';

export interface Freeable { dispose(): void }

/** Per-frame drawing surface handed to scenes and helpers. */
export interface G {
  readonly scene: THREE.Scene;
  readonly camera: CameraKind;
  readonly size: { readonly width: number; readonly height: number };
  /** Device pixel ratio to draw 2D label canvases at. */
  readonly dpr: number;
  /** Resources registered here are disposed before the next frame. */
  readonly track: (...resources: readonly Freeable[]) => void;
  /**
   * Reuse an offscreen label texture across frames, keyed by everything that changes its pixels
   * (text, style, DPR). The owner of the cache disposes the texture; `make` runs only on a miss.
   */
  readonly texture: (key: string, make: () => THREE.CanvasTexture | undefined) => THREE.CanvasTexture | undefined;
  /** Surface a non-fatal problem to the UI (deduplicated). */
  readonly report: (message: string) => void;
}

export interface Control<Id extends string> {
  readonly id: Id;
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly value: number;
}

export type ParamValues = Readonly<Record<string, number>>;
/** `{ a: number, b: number }` derived from the ids of a scene's controls. */
export type ParamsOf<C extends readonly Control<string>[]> = Readonly<Record<C[number]['id'], number>>;

export interface DrawArgs<P> {
  readonly t: number;
  readonly duration: number;
  readonly params: P;
}

/** A scene with its parameter type erased (what the stage and the UI see). */
export interface Scene {
  readonly id: string;
  readonly title: string;
  readonly duration: number;
  readonly camera: CameraKind;
  readonly controls: readonly Control<string>[];
  readonly draw: (g: G, args: DrawArgs<ParamValues>) => void;
}
