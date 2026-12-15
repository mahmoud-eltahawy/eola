import { assertNever } from '~/core/result';
import type { StageStatus } from '~/engine/clock';

// Class strings are written out in full so Tailwind's scanner can see them.
// Conflicting utilities never share a string: variants are separate constants.
export const BTN_BASE =
  'inline-block cursor-pointer rounded-lg border px-[22px] py-2.5 text-sm font-medium whitespace-nowrap no-underline transition disabled:cursor-default disabled:opacity-30';
export const BTN_GHOST = 'border-white/12 bg-white/5 text-fg hover:enabled:bg-white/10';
export const BTN_SOLID = 'border-accent bg-accent font-semibold text-bg hover:enabled:border-accent-hover hover:enabled:bg-accent-hover';

export type AnswerState = 'idle' | 'correct' | 'wrong';

const ANSWER_BASE =
  'answer-math flex min-w-0 w-full cursor-pointer items-start gap-3 rounded-[10px] border px-4 py-[13px] text-start text-[15.5px] leading-[1.55] transition disabled:cursor-default';

export function answerClass(state: AnswerState): string {
  switch (state) {
    case 'idle': return `${ANSWER_BASE} border-white/8 bg-white/4 text-fg hover:enabled:border-white/16 hover:enabled:bg-white/8`;
    case 'correct': return `${ANSWER_BASE} border-ok/40 bg-ok/12 text-[#d3ebc7]`;
    case 'wrong': return `${ANSWER_BASE} border-bad/40 bg-bad/12 text-[#f2c0c4]`;
    default: return assertNever(state);
  }
}

const KEY_BASE = 'flex size-[26px] shrink-0 items-center justify-center rounded-md font-mono text-[12.5px] font-semibold';
export function answerKeyClass(state: AnswerState): string {
  switch (state) {
    case 'idle': return `${KEY_BASE} bg-white/8 text-muted`;
    case 'correct': return `${KEY_BASE} bg-ok/25 text-ok`;
    case 'wrong': return `${KEY_BASE} bg-bad/25 text-bad`;
    default: return assertNever(state);
  }
}

export function answerIcon(state: AnswerState): string {
  switch (state) {
    case 'idle': return '';
    case 'correct': return '✓';
    case 'wrong': return '✗';
    default: return assertNever(state);
  }
}

/** The same state as text, for screen readers (the glyph alone is not enough). */
export function answerStateLabel(state: AnswerState): string {
  switch (state) {
    case 'idle': return '';
    case 'correct': return 'Correct answer';
    case 'wrong': return 'Wrong answer';
    default: return assertNever(state);
  }
}

/** Caption under the figure; empty string = nothing to show. */
export function statusLabel(s: StageStatus): string {
  switch (s.phase) {
    case 'playing': return 'Playing… scrolling is paused until the animation ends';
    case 'paused': return 'Paused — click to continue';
    case 'finished': return '';
    default: return assertNever(s);
  }
}
