import { createSignal } from 'solid-js';
import type { CourseId } from '~/content/courses';
import { CURRICULUM } from '~/content/curriculum';
import type { ParamValues, Scene } from '~/engine/types';
import {
  loadProgress, resetProgress, saveProgress, withAttempt, withCheckpoint, withQuiz, withSection, withSlider,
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
let current: Progress = loadProgress(storage);
const [progress, setProgress] = createSignal<Progress>(current);

/**
 * Apply a pure update and persist it. Updates reduce from `current`, not from the signal: inside a
 * batch (two IO switches, a checkpoint pass followed by a section change) a signal read right after
 * a write still returns the old value, which would silently drop one of the two updates.
 */
const update = (f: (p: Progress) => Progress): void => {
  const prev = current;
  const next = f(prev);
  if (next === prev) return;
  current = next;
  setProgress(next);
  saveProgress(storage, next);
};

export const defaultsOf = (scene: Scene): ParamValues =>
  Object.fromEntries(scene.controls.map((c) => [c.id, c.value]));

export const valuesFor = (scene: Scene): ParamValues => ({ ...defaultsOf(scene), ...progress().sliders[scene.id] });

/** Checkpoints already passed (key = `chapterId:sectionIndex`), restored across reloads. */
export const isPassed = (key: string): boolean => progress().checkpoints[key] === true;

/** Passed checkpoints in one chapter (only indices that exist in the current content count). */
export const passedIn = (chapter: string, sections: number): number => {
  let n = 0;
  for (let i = 0; i < sections; i += 1) if (progress().checkpoints[`${chapter}:${i}`] === true) n += 1;
  return n;
};

export const chapterComplete = (chapter: string, sections: number): boolean =>
  sections > 0 && passedIn(chapter, sections) === sections;

/** A course is complete only when every chapter is ready and every checkpoint is passed. */
export const courseComplete = (course: CourseId): boolean => {
  const chapters = CURRICULUM.filter((c) => c.course === course);
  return chapters.length > 0 && chapters.every((c) => c.ready && chapterComplete(c.id, c.sections));
};

/** Overall completion across the curriculum (stale keys from older content are ignored). */
export function overallProgress(chapters: readonly { readonly id: string; readonly sections: number }[]): {
  readonly done: number;
  readonly total: number;
  readonly percent: number;
} {
  let done = 0;
  let total = 0;
  for (const c of chapters) {
    done += passedIn(c.id, c.sections);
    total += c.sections;
  }
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

export const markPassed = (key: string): void => { update((p) => withCheckpoint(p, key)); };

/** One more wrong checkpoint attempt (kept on this device only). */
export const recordAttempt = (key: string): void => { update((p) => withAttempt(p, key)); };

/** Total wrong attempts in a chapter, for the overview. */
export const attemptsIn = (chapter: string, sections: number): number => {
  let n = 0;
  for (let i = 0; i < sections; i += 1) n += progress().attempts[`${chapter}:${i}`] ?? 0;
  return n;
};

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

/** Wipe every stored trace of progress (the “Reset” action). */
export const resetAll = (): void => {
  current = resetProgress(storage);
  setProgress(current);
};
