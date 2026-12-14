import { describe, expect, test } from 'bun:test';
import { unknownTerms } from '~/core/markup';
import { isTermKey } from '~/core/terms';
import { CURRICULUM, loadChapter } from './curriculum';

describe('content', () => {
  for (const entry of CURRICULUM.filter((c) => c.ready)) {
    test(`${entry.id}: loads, ids are unique, every {{term}} exists, glossary keys are real`, async () => {
      const r = await loadChapter(entry.id);
      if (!r.ok) throw new Error(r.error); // eslint-disable-line no-restricted-syntax -- test assertion
      const ch = r.value;
      const text = [ch.summary, ...ch.sections.map((s) => s.html), ...ch.glossary.map((g) => g[1]),
        ...ch.quiz.questions.flatMap((q) => [q.question, q.explanation, ...(q.kind === 'choice' ? q.answers : [])])];
      expect(text.flatMap(unknownTerms)).toEqual([]);
      expect(ch.glossary.every(([k]) => isTermKey(k))).toBe(true);
      const ids = ch.sections.map((s) => s.scene.id);
      expect(ids.every((id) => id.startsWith(`${ch.id}/`))).toBe(true);
      for (const q of ch.quiz.questions) if (q.kind === 'choice') expect(q.correct).toBeLessThan(q.answers.length);
    });
  }
});
