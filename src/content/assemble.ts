import type { ChapterId } from '~/core/chapterId';
import { fmtInline, fmtMarkdown } from '~/core/markdown';
import type { Html } from '~/core/markup';
import { err, ok, type Result } from '~/core/result';
import type { TermKey } from '~/core/terms';
import type { Scene } from '~/engine/types';
import { parseGlossaryMd, parseLesson, parseQuizMd } from './parse';
import type { Chapter, Question, Quiz, Section } from './types';

/** Everything a chapter chunk provides: authored markdown plus its compiled scene modules. */
export interface ChapterSource {
  readonly id: ChapterId;
  readonly label: string;
  readonly lessonMd: string;
  readonly quizMd: string;
  readonly glossaryMd: string;
  readonly scenes: Readonly<Record<string, Scene>>;
}

/** Parse the authored files, bind scenes, and format every prose field once (KaTeX runs here). */
export function buildChapter(src: ChapterSource): Result<Chapter, string> {
  const lesson = parseLesson(src.lessonMd);
  if (!lesson.ok) return err(lesson.error);
  const quiz = parseQuizMd(src.quizMd);
  if (!quiz.ok) return err(quiz.error);
  const glossary = parseGlossaryMd(src.glossaryMd);
  if (!glossary.ok) return err(glossary.error);

  const summary = fmtMarkdown(lesson.value.summary);
  if (!summary.ok) return err(`lesson.md summary: ${summary.error}`);

  const sections: Section[] = [];
  for (const [i, s] of lesson.value.sections.entries()) {
    const scene = src.scenes[s.scene];
    if (scene === undefined) return err(`lesson.md: section ${i + 1} refers to unknown scene "${s.scene}"`);
    const body = fmtMarkdown(s.body);
    if (!body.ok) return err(`lesson.md: section ${i + 1}: ${body.error}`);
    sections.push({ scene, title: s.title, body: body.value });
  }

  const questions: Question[] = [];
  for (const [i, q] of quiz.value.questions.entries()) {
    const question = fmtInline(q.question);
    if (!question.ok) return err(`quiz.md: question ${i + 1}: ${question.error}`);
    const explanation = fmtMarkdown(q.explanation);
    if (!explanation.ok) return err(`quiz.md: question ${i + 1} explanation: ${explanation.error}`);
    if (q.kind === 'boolean') {
      questions.push({ kind: 'boolean', question: question.value, correct: q.correct === 0, explanation: explanation.value });
      continue;
    }
    const answers = [];
    for (const a of q.answers) {
      const html = fmtInline(a);
      if (!html.ok) return err(`quiz.md: question ${i + 1} answer: ${html.error}`);
      answers.push(html.value);
    }
    questions.push({ kind: 'choice', question: question.value, answers, correct: q.correct, explanation: explanation.value });
  }

  const glossaryEntries: (readonly [TermKey, Html])[] = [];
  for (const [key, def] of glossary.value) {
    const html = fmtMarkdown(def);
    if (!html.ok) return err(`glossary.md: ${key}: ${html.error}`);
    glossaryEntries.push([key, html.value]);
  }

  const builtQuiz: Quiz = { passThreshold: quiz.value.passThreshold, questions };
  return ok({
    id: src.id,
    chapter: src.label,
    title: lesson.value.title,
    summary: summary.value,
    sections,
    glossary: glossaryEntries,
    quiz: builtQuiz,
  });
}
