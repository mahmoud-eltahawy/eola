import type * as THREE from 'three';

/** A point: 2D or 3D (z defaults to 0). */
export type Pt = readonly [x: number, y: number, z?: number];
export type CameraKind = '2d' | '3d';

export interface Freeable { dispose(): void }

/** Per-frame drawing surface handed to scenes and helpers. */
export interface G {
  readonly scene: THREE.Scene;
  readonly size: { readonly width: number; readonly height: number };
  /** Resources registered here are disposed before the next frame. */
  readonly track: (...resources: readonly Freeable[]) => void;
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

/** A hands-on goal for a section checkpoint: passes when the (slider) parameters satisfy it. */
export interface Task {
  readonly goal: (params: ParamValues) => boolean;
}

/** A scene with its parameter type erased (what the stage and the UI see). */
export interface Scene {
  readonly id: string;
  readonly title: string;
  readonly duration: number;
  readonly camera: CameraKind;
  readonly controls: readonly Control<string>[];
  /** Present when the scene is built for a "task" checkpoint (see `lesson.md` `<!-- check: task -->`). */
  readonly task?: Task;
  readonly draw: (g: G, args: DrawArgs<ParamValues>) => void;
}
