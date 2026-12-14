import { createSignal } from 'solid-js';
import type { ParamValues, Scene } from '~/engine/types';

/** Slider values per scene id (kept when you scroll away and back). */
const [all, setAll] = createSignal<Readonly<Record<string, ParamValues>>>({});

export const defaultsOf = (scene: Scene): ParamValues =>
  Object.fromEntries(scene.controls.map((c) => [c.id, c.value]));

export const valuesFor = (scene: Scene): ParamValues => ({ ...defaultsOf(scene), ...all()[scene.id] });

const [passed, setPassed] = createSignal<Readonly<Record<string, true>>>({});

/** Checkpoints already passed this session (key = `chapterId:sectionIndex`). */
export const isPassed = (key: string): boolean => passed()[key] === true;

export function markPassed(key: string): void {
  setPassed((prev) => (prev[key] === true ? prev : { ...prev, [key]: true }));
}

export function setParam(sceneId: string, id: string, value: number): void {
  setAll((prev) => ({ ...prev, [sceneId]: { ...prev[sceneId], [id]: value } }));
}
