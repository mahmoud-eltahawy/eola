import { mintHtml } from '~/core/markup';
import { err, ok, type Result } from '~/core/result';
import type { Scene } from '~/engine/types';
import type { Chapter, Checkpoint, CompiledChapter, CompiledCheckpoint, Question } from './types';

/** Brand a compiled checkpoint (the checker already guaranteed its shape at compile time). */
function bindCheckpoint(cp: CompiledCheckpoint | undefined): Checkpoint | undefined {
  if (cp === undefined) return undefined;
  return {
    kind: 'question',
    question: mintHtml(cp.question),
    answers: cp.answers.map((a) => mintHtml(a)),
    correct: cp.correct,
    explanation: mintHtml(cp.explanation),
    ...(cp.hint === undefined ? {} : { hint: mintHtml(cp.hint) }),
  };
}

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
    const checkpoint = bindCheckpoint(s.checkpoint);
    sections.push({
      scene,
      title: s.title,
      sceneAlt: s.sceneAlt ?? `${s.title} — ${scene.title}`,
      body: mintHtml(s.body),
      ...(checkpoint === undefined ? {} : { checkpoint }),
    });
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
    ...(compiled.quote === undefined
      ? {}
      : { quote: { text: mintHtml(compiled.quote.text), attribution: compiled.quote.attribution } }),
    summary: mintHtml(compiled.summary),
    sections,
    glossary: compiled.glossary.map(([term, definition]) => [term, mintHtml(definition)] as const),
    quiz: { passThreshold: compiled.quiz.passThreshold, questions },
    mathFontCache: mintHtml(compiled.mathFontCache),
  });
}
