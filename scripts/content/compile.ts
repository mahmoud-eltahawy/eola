import type { ChapterId } from '~/core/chapterId';
import { err, ok, type Result } from '~/core/result';
import type { TermKey } from '~/core/terms';
import type { CompiledChapter, CompiledCheckpoint, CompiledQuestion, CompiledSection } from '~/content/types';
import { createMathRenderer, fmtInline, fmtMarkdown, type MathRenderer } from './markdown';
import { matrixShapeErrors, parseGlossaryMd, parseLesson, parseQuizMd, type CheckpointPart } from './parse';

/** The authored sources of one chapter, as read from its folder. */
export interface ChapterMarkdown {
  readonly id: ChapterId;
  readonly lessonMd: string;
  readonly quizMd: string;
  readonly glossaryMd: string;
  /** `scenes/*.ts` basenames: every `<!-- scene: name -->` must be one of them. */
  readonly sceneNames: readonly string[];
}

/** A checkpoint is formatted like quiz content: inline question/answers, block explanation. */
function compileCheckpoint(cp: CheckpointPart, math: MathRenderer, where: string): Result<CompiledCheckpoint, string> {
  const question = fmtInline(cp.question, math);
  if (!question.ok) return err(`${where}: ${question.error}`);
  const explanation = fmtMarkdown(cp.explanation, math);
  if (!explanation.ok) return err(`${where}: ${explanation.error}`);
  let hint: string | undefined;
  if (cp.hint !== undefined) {
    const compiled = fmtMarkdown(cp.hint, math);
    if (!compiled.ok) return err(`${where} hint: ${compiled.error}`);
    hint = compiled.value;
  }
  const answers: string[] = [];
  for (const a of cp.answers) {
    const html = fmtInline(a, math);
    if (!html.ok) return err(`${where}: ${html.error}`);
    answers.push(html.value);
  }
  return ok({
    kind: 'question',
    question: question.value,
    answers,
    correct: cp.correct,
    explanation: explanation.value,
    ...(hint === undefined ? {} : { hint }),
  });
}

/**
 * Compile a chapter's markdown to plain data: every prose field becomes HTML, math becomes SVG.
 * Runs only in the content CLI and the freshness test (marked + MathJax are devDependencies).
 */
export function compileChapter(src: ChapterMarkdown): Result<CompiledChapter, string> {
  const shape = matrixShapeErrors([src.lessonMd, src.quizMd, src.glossaryMd].join('\n\n'));
  if (shape[0] !== undefined) return err(shape[0]);

  const lesson = parseLesson(src.lessonMd);
  if (!lesson.ok) return err(lesson.error);
  const quiz = parseQuizMd(src.quizMd);
  if (!quiz.ok) return err(quiz.error);
  const glossary = parseGlossaryMd(src.glossaryMd);
  if (!glossary.ok) return err(glossary.error);

  const math = createMathRenderer();

  let quote: { readonly text: string; readonly attribution: string } | undefined;
  if (lesson.value.quote !== undefined) {
    const text = fmtInline(lesson.value.quote.text, math);
    if (!text.ok) return err(`lesson.md quote: ${text.error}`);
    quote = { text: text.value, attribution: lesson.value.quote.attribution };
  }

  const summary = fmtMarkdown(lesson.value.summary, math);
  if (!summary.ok) return err(`lesson.md summary: ${summary.error}`);

  const sections: CompiledSection[] = [];
  for (const [i, s] of lesson.value.sections.entries()) {
    if (!src.sceneNames.includes(s.scene)) {
      return err(`lesson.md: section ${i + 1} refers to unknown scene "${s.scene}" (known: ${src.sceneNames.join(', ')})`);
    }
    const body = fmtMarkdown(s.body, math);
    if (!body.ok) return err(`lesson.md: section ${i + 1}: ${body.error}`);
    let checkpoint: CompiledCheckpoint | undefined;
    if (s.checkpoint !== undefined) {
      const compiled = compileCheckpoint(s.checkpoint, math, `lesson.md: section ${i + 1} checkpoint`);
      if (!compiled.ok) return err(compiled.error);
      checkpoint = compiled.value;
    }
    sections.push({
      title: s.title,
      scene: s.scene,
      ...(s.sceneAlt === undefined ? {} : { sceneAlt: s.sceneAlt }),
      body: body.value,
      ...(checkpoint === undefined ? {} : { checkpoint }),
    });
  }

  const questions: CompiledQuestion[] = [];
  for (const [i, q] of quiz.value.questions.entries()) {
    const question = fmtInline(q.question, math);
    if (!question.ok) return err(`quiz.md: question ${i + 1}: ${question.error}`);
    const explanation = fmtMarkdown(q.explanation, math);
    if (!explanation.ok) return err(`quiz.md: question ${i + 1} explanation: ${explanation.error}`);
    if (q.kind === 'boolean') {
      questions.push({ kind: 'boolean', question: question.value, correct: q.correct === 0, explanation: explanation.value });
      continue;
    }
    const answers: string[] = [];
    for (const a of q.answers) {
      const html = fmtInline(a, math);
      if (!html.ok) return err(`quiz.md: question ${i + 1} answer: ${html.error}`);
      answers.push(html.value);
    }
    questions.push({ kind: 'choice', question: question.value, answers, correct: q.correct, explanation: explanation.value });
  }

  const glossaryEntries: (readonly [TermKey, string])[] = [];
  for (const [key, def] of glossary.value) {
    const html = fmtMarkdown(def, math);
    if (!html.ok) return err(`glossary.md: ${key}: ${html.error}`);
    glossaryEntries.push([key, html.value]);
  }

  return ok({
    id: src.id,
    title: lesson.value.title,
    summary: summary.value,
    sections,
    glossary: glossaryEntries,
    quiz: { passThreshold: quiz.value.passThreshold, questions },
    mathFontCache: math.fontCache(),
    ...(quote === undefined ? {} : { quote }),
  });
}
