/**
 * Local-first progress that survives reloads: passed checkpoints, the active section per chapter,
 * slider positions and best quiz scores. The stored value is versioned; `migrate` is the one place
 * that knows how to read old data (and how to refuse data from a newer schema).
 */

export const STORAGE_KEY = 'jawhar-linear-progress';
export const SCHEMA_VERSION = 2;

export interface QuizBest {
  readonly correct: number;
  readonly total: number;
}

export interface Progress {
  readonly version: number;
  /** `chapterId:sectionIndex` → passed. */
  readonly checkpoints: Readonly<Record<string, true>>;
  /** chapterId → last active section index. */
  readonly sections: Readonly<Record<string, number>>;
  /** sceneId → control id → value. */
  readonly sliders: Readonly<Record<string, Readonly<Record<string, number>>>>;
  /** chapterId → best quiz result. */
  readonly quizzes: Readonly<Record<string, QuizBest>>;
  /** `chapterId:sectionIndex` → wrong checkpoint attempts (local only, never sent anywhere). */
  readonly attempts: Readonly<Record<string, number>>;
}

/** The subset of Web Storage this module needs (`localStorage`, or a fake in tests). */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const emptyProgress = (): Progress => ({
  version: SCHEMA_VERSION, checkpoints: {}, sections: {}, sliders: {}, quizzes: {}, attempts: {},
});

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

// ---- decoding (unknown JSON → Progress, field by field, never trusting the input) ---------------

function readFlags(v: unknown): Record<string, true> {
  if (!isRecord(v)) return {};
  const out: Record<string, true> = {};
  for (const [k, x] of Object.entries(v)) if (x === true) out[k] = true;
  return out;
}

function readIndexes(v: unknown): Record<string, number> {
  if (!isRecord(v)) return {};
  const out: Record<string, number> = {};
  for (const [k, x] of Object.entries(v)) if (typeof x === 'number' && Number.isInteger(x) && x >= 0) out[k] = x;
  return out;
}

function readAttempts(v: unknown): Record<string, number> {
  if (!isRecord(v)) return {};
  const out: Record<string, number> = {};
  for (const [k, x] of Object.entries(v)) if (typeof x === 'number' && Number.isInteger(x) && x > 0) out[k] = x;
  return out;
}

function readSliders(v: unknown): Record<string, Record<string, number>> {
  if (!isRecord(v)) return {};
  const out: Record<string, Record<string, number>> = {};
  for (const [scene, values] of Object.entries(v)) {
    if (!isRecord(values)) continue;
    const nums: Record<string, number> = {};
    for (const [id, x] of Object.entries(values)) if (typeof x === 'number' && Number.isFinite(x)) nums[id] = x;
    if (Object.keys(nums).length > 0) out[scene] = nums;
  }
  return out;
}

function readQuizBests(v: unknown): Record<string, QuizBest> {
  if (!isRecord(v)) return {};
  const out: Record<string, QuizBest> = {};
  for (const [chapter, entry] of Object.entries(v)) {
    if (!isRecord(entry)) continue;
    const correct = entry['correct'];
    const total = entry['total'];
    if (typeof correct !== 'number' || typeof total !== 'number') continue;
    if (!Number.isInteger(correct) || !Number.isInteger(total) || correct < 0 || total <= 0 || correct > total) continue;
    out[chapter] = { correct, total };
  }
  return out;
}

/**
 * Decode persisted data into the current schema.
 * - version 0 (session-only era or garbage): nothing trustworthy to keep;
 * - a version from the future: discard rather than misread;
 * - version 1: keep the old fields, add the empty attempts map (v2);
 * - version 2: keep every valid field and drop the rest.
 */
export function migrate(raw: unknown): Progress {
  if (!isRecord(raw)) return emptyProgress();
  const version = typeof raw['version'] === 'number' ? raw['version'] : 0;
  if (version < 1 || version > SCHEMA_VERSION) return emptyProgress();
  return {
    version: SCHEMA_VERSION,
    checkpoints: readFlags(raw['checkpoints']),
    sections: readIndexes(raw['sections']),
    sliders: readSliders(raw['sliders']),
    quizzes: readQuizBests(raw['quizzes']),
    attempts: readAttempts(raw['attempts']),
  };
}

export function loadProgress(storage: StorageLike | undefined): Progress {
  if (storage === undefined) return emptyProgress();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) return emptyProgress();
    const parsed: unknown = JSON.parse(raw);
    return migrate(parsed);
  } catch {
    return emptyProgress(); // storage unreadable or corrupt JSON: start clean
  }
}

/** Write the progress; false when storage refuses (quota, private mode) and progress stays in memory. */
export function saveProgress(storage: StorageLike | undefined, progress: Progress): boolean {
  if (storage === undefined) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

/** Forget everything on this device; returns the empty progress to continue with. */
export function resetProgress(storage: StorageLike | undefined): Progress {
  try {
    storage?.removeItem(STORAGE_KEY);
  } catch {
    // nothing to do: the in-memory reset below is what the UI shows
  }
  return emptyProgress();
}

// ---- pure updates (return the same object when nothing changes) -------------------------------

export const withCheckpoint = (p: Progress, key: string): Progress =>
  p.checkpoints[key] === true ? p : { ...p, checkpoints: { ...p.checkpoints, [key]: true } };

export const withSection = (p: Progress, chapter: string, index: number): Progress =>
  p.sections[chapter] === index ? p : { ...p, sections: { ...p.sections, [chapter]: index } };

export function withSlider(p: Progress, sceneId: string, id: string, value: number): Progress {
  const scene = p.sliders[sceneId] ?? {};
  if (scene[id] === value) return p;
  return { ...p, sliders: { ...p.sliders, [sceneId]: { ...scene, [id]: value } } };
}

/** Keep the best quiz result: more correct answers wins, ties keep the old one. */
export function withQuiz(p: Progress, chapter: string, best: QuizBest): Progress {
  const prev = p.quizzes[chapter];
  if (prev !== undefined && prev.correct >= best.correct) return p;
  return { ...p, quizzes: { ...p.quizzes, [chapter]: best } };
}

/** Count one more wrong attempt at a checkpoint. */
export function withAttempt(p: Progress, key: string): Progress {
  return { ...p, attempts: { ...p.attempts, [key]: (p.attempts[key] ?? 0) + 1 } };
}
