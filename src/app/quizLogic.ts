import { assertNever } from '~/core/result';
import { mintHtml, type Html } from '~/core/markup';
import type { Question, Quiz } from '~/content/types';

/** Pure quiz state machine (the UI is a thin view over it). */
export interface QuizState {
  readonly current: number;
  readonly picks: readonly (number | undefined)[];
  readonly phase: 'asking' | 'results';
}

const BOOLEAN_LABELS: readonly [Html, Html] = [mintHtml('True'), mintHtml('False')];

export function choicesOf(q: Question): readonly Html[] {
  switch (q.kind) {
    case 'choice': return q.answers;
    case 'boolean': return BOOLEAN_LABELS;
    default: return assertNever(q);
  }
}

export function correctIndexOf(q: Question): number {
  switch (q.kind) {
    case 'choice': return q.correct;
    case 'boolean': return q.correct ? 0 : 1;
    default: return assertNever(q);
  }
}

export const initialState = (total: number): QuizState =>
  ({ current: 0, picks: Array.from({ length: total }, () => undefined), phase: 'asking' });

export function pick(s: QuizState, choice: number): QuizState {
  if (s.picks[s.current] !== undefined) return s;
  return { ...s, picks: s.picks.map((p, i) => (i === s.current ? choice : p)) };
}

export function next(s: QuizState): QuizState {
  if (s.picks[s.current] === undefined) return s;
  return s.current < s.picks.length - 1 ? { ...s, current: s.current + 1 } : { ...s, phase: 'results' };
}

export const prev = (s: QuizState): QuizState => (s.current > 0 ? { ...s, current: s.current - 1 } : s);

export interface Score { readonly correct: number; readonly total: number; readonly percent: number; readonly passed: boolean }

export function score(s: QuizState, quiz: Quiz): Score {
  const total = quiz.questions.length;
  const correct = quiz.questions.filter((q, i) => s.picks[i] === correctIndexOf(q)).length;
  return { correct, total, percent: total === 0 ? 0 : Math.round((correct / total) * 100), passed: total > 0 && correct / total >= quiz.passThreshold };
}

/** Jump back to the first wrong answer (stays put if there is none). */
export function review(s: QuizState, quiz: Quiz): QuizState {
  const i = quiz.questions.findIndex((q, k) => s.picks[k] !== correctIndexOf(q));
  return i < 0 ? s : { ...s, current: i, phase: 'asking' };
}
