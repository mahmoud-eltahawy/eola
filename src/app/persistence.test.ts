import { describe, expect, test } from 'bun:test';
import {
  emptyProgress, loadProgress, migrate, resetProgress, saveProgress, SCHEMA_VERSION, STORAGE_KEY,
  withAttempt, withCheckpoint, withQuiz, withSection, withSlider,
  type Progress, type StorageLike,
} from './persistence';

class MemoryStorage implements StorageLike {
  readonly map = new Map<string, string>();
  getItem(key: string): string | null { return this.map.get(key) ?? null; }
  setItem(key: string, value: string): void { this.map.set(key, value); }
  removeItem(key: string): void { this.map.delete(key); }
}

const full = (): Progress =>
  withAttempt(
    withQuiz(
      withSlider(
        withSection(withCheckpoint(emptyProgress(), 'ch01:0'), 'ch01', 3),
        'ch01/addition', 'a', 1.5,
      ),
      'ch01', { correct: 2, total: 3 },
    ),
    'ch01:0',
  );

describe('progress persistence', () => {
  test('nothing stored → empty progress', () => {
    expect(loadProgress(new MemoryStorage())).toEqual(emptyProgress());
  });

  test('progress round-trips through storage', () => {
    const storage = new MemoryStorage();
    const p = full();
    expect(saveProgress(storage, p)).toBe(true);
    expect(loadProgress(storage)).toEqual(p);
  });

  test('no storage available → empty progress, save reports false', () => {
    expect(loadProgress(undefined)).toEqual(emptyProgress());
    expect(saveProgress(undefined, full())).toBe(false);
  });

  test('corrupt JSON falls back to empty progress', () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, '{not json');
    expect(loadProgress(storage)).toEqual(emptyProgress());
  });

  test('migration: unversioned/old data is discarded, future schema is refused', () => {
    expect(migrate({ checkpoints: { 'ch01:0': true } })).toEqual(emptyProgress());
    expect(migrate({ version: 0, checkpoints: { 'ch01:0': true } })).toEqual(emptyProgress());
    expect(migrate({ version: SCHEMA_VERSION + 1, checkpoints: { 'ch01:0': true } })).toEqual(emptyProgress());
    expect(migrate('nope')).toEqual(emptyProgress());
    expect(migrate(null)).toEqual(emptyProgress());
  });

  test('migration: current schema keeps valid fields and drops invalid ones', () => {
    const p = migrate({
      version: SCHEMA_VERSION,
      checkpoints: { 'ch01:0': true, 'ch02:1': 'yes' },
      sections: { ch01: 2, ch02: -1, ch03: 1.5 },
      sliders: { 'ch01/addition': { a: 2, b: 'x' }, bad: 3 },
      quizzes: { ch01: { correct: 2, total: 3 }, ch02: { correct: 5, total: 3 }, ch03: { correct: 1 } },
    });
    expect(p).toEqual({
      version: SCHEMA_VERSION,
      checkpoints: { 'ch01:0': true },
      sections: { ch01: 2 },
      sliders: { 'ch01/addition': { a: 2 } },
      quizzes: { ch01: { correct: 2, total: 3 } },
      attempts: {},
    });
  });

  test('migration: v1 keeps its progress and starts an empty attempts map', () => {
    const p = migrate({
      version: 1,
      checkpoints: { 'ch01:0': true },
      sections: { ch01: 2 },
      sliders: {},
      quizzes: { ch01: { correct: 2, total: 3 } },
    });
    expect(p).toEqual({
      version: SCHEMA_VERSION,
      checkpoints: { 'ch01:0': true },
      sections: { ch01: 2 },
      sliders: {},
      quizzes: { ch01: { correct: 2, total: 3 } },
      attempts: {},
    });
    expect(migrate({ version: 2, attempts: { 'ch01:0': 2, bad: -1, worse: 1.5 } }).attempts).toEqual({ 'ch01:0': 2 });
  });

  test('wrong attempts accumulate', () => {
    const once = withAttempt(emptyProgress(), 'ch01:0');
    expect(once.attempts).toEqual({ 'ch01:0': 1 });
    expect(withAttempt(once, 'ch01:0').attempts).toEqual({ 'ch01:0': 2 });
  });

  test('best quiz score only improves', () => {
    const first = withQuiz(emptyProgress(), 'ch01', { correct: 2, total: 3 });
    expect(withQuiz(first, 'ch01', { correct: 1, total: 3 })).toBe(first);
    expect(withQuiz(first, 'ch01', { correct: 3, total: 3 })).toMatchObject({ quizzes: { ch01: { correct: 3, total: 3 } } });
  });

  test('unchanged updates return the same object', () => {
    const p = full();
    expect(withCheckpoint(p, 'ch01:0')).toBe(p);
    expect(withSection(p, 'ch01', 3)).toBe(p);
    expect(withSlider(p, 'ch01/addition', 'a', 1.5)).toBe(p);
    expect(withQuiz(p, 'ch01', { correct: 1, total: 3 })).toBe(p);
  });

  test('reset removes the stored value and starts from empty', () => {
    const storage = new MemoryStorage();
    saveProgress(storage, full());
    expect(resetProgress(storage)).toEqual(emptyProgress());
    expect(storage.getItem(STORAGE_KEY)).toBeNull();
  });
});
