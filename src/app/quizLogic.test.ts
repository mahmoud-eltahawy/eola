import { describe, expect, test } from 'bun:test';
import type { Quiz } from '~/content/types';
import { mintHtml } from '~/core/markup';
import { initialState, next, pick, prev, review, score } from './quizLogic';

const QUIZ: Quiz = {
  passThreshold: 0.5,
  questions: [
    { kind: 'choice', question: mintHtml('q1'), answers: [mintHtml('a'), mintHtml('b')], correct: 1, explanation: mintHtml('') },
    { kind: 'boolean', question: mintHtml('q2'), correct: true, explanation: mintHtml('') },
  ],
};

describe('quiz state machine', () => {
  test('cannot advance before answering, and answers are final', () => {
    const s0 = initialState(2);
    expect(next(s0)).toBe(s0);
    const s1 = pick(s0, 0);
    expect(pick(s1, 1)).toBe(s1);
  });
  test('scores, reviews the first mistake, ends in results', () => {
    let s = pick(initialState(2), 0);        // wrong (correct is 1)
    s = pick(next(s), 0);                    // boolean true -> index 0 -> correct
    s = next(s);
    expect(s.phase).toBe('results');
    expect(score(s, QUIZ)).toEqual({ correct: 1, total: 2, percent: 50, passed: true });
    const r = review(s, QUIZ);
    expect(r.phase).toBe('asking');
    expect(r.current).toBe(0);
    expect(prev(r)).toBe(r);
  });
});
