import { createSignal } from 'solid-js';
import type { ParamValues, Scene } from '~/engine/types';
import {
  loadProgress, resetProgress, saveProgress, withCheckpoint, withQuiz, withSection, withSlider,
  type Progress, type QuizBest, type StorageLike,
} from './persistence';

/** `localStorage` when the environment allows it (access itself can throw in sandboxed contexts). */
const storage = ((): StorageLike | undefined => {
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage;
  } catch {
    return undefined;
  }
})();

/** One progress value for the whole app, hydrated from storage at startup and written through. */
const [progress, setProgress] = createSignal<Progress>(loadProgress(storage));

/** Apply a pure update and persist it; nothing reads a signal back after writing it. */
const update = (f: (p: Progress) => Progress): void => {
  const prev = progress();
  const next = f(prev);
  if (next === prev) return;
  setProgress(next);
  saveProgress(storage, next);
};

export const defaultsOf = (scene: Scene): ParamValues =>
  Object.fromEntries(scene.controls.map((c) => [c.id, c.value]));

export const valuesFor = (scene: Scene): ParamValues => ({ ...defaultsOf(scene), ...progress().sliders[scene.id] });

/** Checkpoints already passed (key = `chapterId:sectionIndex`), restored across reloads. */
export const isPassed = (key: string): boolean => progress().checkpoints[key] === true;

export const markPassed = (key: string): void => { update((p) => withCheckpoint(p, key)); };

export const setParam = (sceneId: string, id: string, value: number): void => {
  update((p) => withSlider(p, sceneId, id, value));
};

/** Last section the reader was on in this chapter (0 when unknown). */
export const activeSection = (chapter: string): number => progress().sections[chapter] ?? 0;

export const rememberSection = (chapter: string, index: number): void => {
  update((p) => withSection(p, chapter, index));
};

export const bestQuiz = (chapter: string): QuizBest | undefined => progress().quizzes[chapter];

export const rememberQuiz = (chapter: string, best: QuizBest): void => {
  update((p) => withQuiz(p, chapter, best));
};

/** Wipe every stored trace of progress (the «إعادة الضبط» action). */
export const resetAll = (): void => { setProgress(resetProgress(storage)); };
