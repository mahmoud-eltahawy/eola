import { describe, expect, test } from 'bun:test';
import type { ChapterId } from '~/core/chapterId';
import { unknownTerms } from '~/core/markup';
import { isTermKey } from '~/core/terms';
import { compileChapterFromDisk } from '../../scripts/content/fromDisk';
import ch01 from './ch01/compiled';
import ch02 from './ch02/compiled';
import ch03 from './ch03/compiled';
import ch04 from './ch04/compiled';
import ch05 from './ch05/compiled';
import ch06 from './ch06/compiled';
import ch07 from './ch07/compiled';
import ch08 from './ch08/compiled';
import ch09 from './ch09/compiled';
import ch10 from './ch10/compiled';
import ch11 from './ch11/compiled';
import ch12 from './ch12/compiled';
import ch13 from './ch13/compiled';
import ch14 from './ch14/compiled';
import ch15 from './ch15/compiled';
import ch16 from './ch16/compiled';
import ch17 from './ch17/compiled';
import ch18 from './ch18/compiled';
import ch19 from './ch19/compiled';
import ch20 from './ch20/compiled';
import ch21 from './ch21/compiled';
import ch22 from './ch22/compiled';
import ch23 from './ch23/compiled';
import ch24 from './ch24/compiled';
import { CURRICULUM, loadChapter } from './curriculum';
import type { CompiledChapter } from './types';

const COMPILED: Readonly<Partial<Record<ChapterId, CompiledChapter>>> = { ch01, ch02, ch03, ch04, ch05, ch06, ch07, ch08, ch09, ch10, ch11, ch12, ch13, ch14, ch15, ch16, ch17, ch18, ch19, ch20, ch21, ch22, ch23, ch24 };

describe('content', () => {
  for (const entry of CURRICULUM.filter((c) => c.ready)) {
    test(`${entry.id}: loads, ids are unique, every {{term}} exists, glossary keys are real`, async () => {
      const r = await loadChapter(entry.id);
      if (!r.ok) throw new Error(r.error); // oxlint-disable-line project/no-throw -- test assertion
      const ch = r.value;
      expect(ch.sections.length).toBe(entry.sections);
      expect(entry.summary.length).toBeGreaterThan(0);
      const text = [ch.summary, ...ch.sections.map((s) => s.body), ...ch.glossary.map((g) => g[1]),
        ...ch.quiz.questions.flatMap((q) => [q.question, q.explanation, ...(q.kind === 'choice' ? q.answers : [])])];
      expect(text.flatMap(unknownTerms)).toEqual([]);
      expect(ch.glossary.every(([k]) => isTermKey(k))).toBe(true);
      expect(ch.sections.at(-1)?.body).toContain('class="think"');
      const ids = ch.sections.map((s) => s.scene.id);
      expect(ids.every((id) => id.startsWith(`${ch.id}/`))).toBe(true);
      for (const q of ch.quiz.questions) if (q.kind === 'choice') expect(q.correct).toBeLessThan(q.answers.length);
      for (const s of ch.sections) {
        const cp = s.checkpoint;
        expect(cp).toBeDefined();
        if (cp !== undefined) expect(cp.correct).toBeLessThan(cp.answers.length);
      }
    });
    test(`${entry.id}: compiled.ts is up to date with the markdown`, () => {
      const fresh = compileChapterFromDisk(entry.id);
      if (!fresh.ok) throw new Error(fresh.error); // oxlint-disable-line project/no-throw -- test assertion
      const committed = COMPILED[entry.id];
      if (committed === undefined) throw new Error(`missing compiled data for ${entry.id}`); // oxlint-disable-line project/no-throw -- test assertion
      expect(fresh.value).toEqual(committed);
    });
  }
});
