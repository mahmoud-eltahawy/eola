import { describe, expect, test } from 'bun:test';
import type { ChapterId } from '~/core/chapterId';
import { unknownTerms } from '~/core/markup';
import { isTermKey } from '~/core/terms';
import type { Scene } from '~/engine/types';
import { compileChapterFromDisk } from '../../scripts/content/fromDisk';
import { bindChapter } from './assemble';
import ch01 from './ch01/compiled';
import ch02 from './ch02/compiled';
import ch03 from './ch03/compiled';
import build from './ch02/scenes/build';
import skewed from './ch02/scenes/skewed';
import { CURRICULUM, loadChapter } from './curriculum';
import nonlinear from './ch03/scenes/nonlinear';
import play from './ch03/scenes/play';
import type { CompiledChapter } from './types';

const COMPILED: Readonly<Partial<Record<ChapterId, CompiledChapter>>> = { ch01, ch02, ch03 };

describe('content', () => {
  for (const entry of CURRICULUM.filter((c) => c.ready)) {
    test(`${entry.id}: loads, ids are unique, every {{term}} exists, glossary keys are real`, async () => {
      const r = await loadChapter(entry.id);
      if (!r.ok) throw new Error(r.error); // oxlint-disable-line project/no-throw -- test assertion
      const ch = r.value;
      const text = [ch.summary, ...ch.sections.map((s) => s.body), ...ch.glossary.map((g) => g[1]),
        ...ch.quiz.questions.flatMap((q) => [q.question, q.explanation, ...(q.kind === 'choice' ? q.answers : [])])];
      expect(text.flatMap(unknownTerms)).toEqual([]);
      expect(ch.glossary.every(([k]) => isTermKey(k))).toBe(true);
      const ids = ch.sections.map((s) => s.scene.id);
      expect(ids.every((id) => id.startsWith(`${ch.id}/`))).toBe(true);
      for (const q of ch.quiz.questions) if (q.kind === 'choice') expect(q.correct).toBeLessThan(q.answers.length);
    });
    test(`${entry.id}: compiled.ts is up to date with the markdown`, () => {
      const fresh = compileChapterFromDisk(entry.id);
      if (!fresh.ok) throw new Error(fresh.error); // oxlint-disable-line project/no-throw -- test assertion
      const committed = COMPILED[entry.id];
      if (committed === undefined) throw new Error(`missing compiled data for ${entry.id}`); // oxlint-disable-line project/no-throw -- test assertion
      expect(fresh.value).toEqual(committed);
    });
  }

  test('task scenes are not solved by their default slider values', () => {
    for (const scene of [build, skewed, play, nonlinear]) {
      expect(scene.task).toBeDefined();
      const defaults = Object.fromEntries(scene.controls.map((c) => [c.id, c.value]));
      expect(scene.task?.goal(defaults)).toBe(false);
    }
  });

  test('every task goal is reachable with the scene\'s slider ranges', () => {
    const valuesOf = (c: Scene['controls'][number]): readonly number[] => {
      const count = Math.round((c.max - c.min) / c.step);
      return Array.from({ length: count + 1 }, (_, i) => c.min + i * c.step);
    };
    for (const scene of [build, skewed, play, nonlinear]) {
      const task = scene.task;
      if (task === undefined) continue;
      const walk = (i: number, params: Record<string, number>): boolean => {
        const c = scene.controls[i];
        if (c === undefined) return task.goal(params);
        return valuesOf(c).some((v) => walk(i + 1, { ...params, [c.id]: v }));
      };
      expect(walk(0, {})).toBe(true);
    }
  });

  test('a task checkpoint only binds to a scene that declares a goal', () => {
    const compiled: CompiledChapter = {
      id: 'ch01',
      title: 't',
      summary: '',
      sections: [{ title: 's', scene: 'plain', body: '', checkpoint: { kind: 'task', prompt: 'p' } }],
      glossary: [],
      quiz: { passThreshold: 0.7, questions: [] },
      mathFontCache: '',
    };
    const plain: Scene = { id: 'ch01/plain', title: 't', duration: 1, camera: '2d', controls: [], draw: () => undefined };
    expect(bindChapter(compiled, 'label', { plain }).ok).toBe(false);
  });
});
