import { mintHtml } from '~/core/markup';
import { err, ok, type Result } from '~/core/result';
import type { Scene } from '~/engine/types';
import type { Chapter, CompiledChapter, Question } from './types';

/**
 * Bind a chapter's compiled markdown (generated `compiled.ts`) to its live scene modules.
 * This is the whole runtime cost of authoring: a lookup and branding the pre-rendered HTML.
 */
export function bindChapter(
  compiled: CompiledChapter,
  label: string,
  scenes: Readonly<Record<string, Scene>>,
): Result<Chapter, string> {
  const sections = [];
  for (const [i, s] of compiled.sections.entries()) {
    const scene = scenes[s.scene];
    if (scene === undefined) return err(`lesson.md: section ${i + 1} refers to unknown scene "${s.scene}"`);
    sections.push({ scene, title: s.title, body: mintHtml(s.body) });
  }
  const questions: Question[] = compiled.quiz.questions.map((q) =>
    q.kind === 'boolean'
      ? { kind: 'boolean', question: mintHtml(q.question), correct: q.correct, explanation: mintHtml(q.explanation) }
      : {
          kind: 'choice',
          question: mintHtml(q.question),
          answers: q.answers.map((a) => mintHtml(a)),
          correct: q.correct,
          explanation: mintHtml(q.explanation),
        },
  );
  return ok({
    id: compiled.id,
    chapter: label,
    title: compiled.title,
    summary: mintHtml(compiled.summary),
    sections,
    glossary: compiled.glossary.map(([term, definition]) => [term, mintHtml(definition)] as const),
    quiz: { passThreshold: compiled.quiz.passThreshold, questions },
    mathFontCache: mintHtml(compiled.mathFontCache),
  });
}
