import type { ChapterId } from '~/core/chapterId';
import type { TermKey } from '~/core/terms';
import type { Scene } from '~/engine/types';

export interface ChoiceQuestion {
  readonly kind: 'choice';
  readonly question: string;
  readonly answers: readonly string[];
  /** Index into `answers`. */
  readonly correct: number;
  readonly explanation: string;
}
export interface BooleanQuestion {
  readonly kind: 'boolean';
  readonly question: string;
  readonly correct: boolean;
  readonly explanation: string;
}
export type Question = ChoiceQuestion | BooleanQuestion;
export interface Quiz { readonly passThreshold: number; readonly questions: readonly Question[] }

/** Authored markup: `{{term}}` keys and `<code>[a b; c d]</code>` matrices, formatted at render time. */
export interface Section { readonly scene: Scene; readonly title: string; readonly html: string }

export interface Chapter {
  readonly id: ChapterId;
  readonly chapter: string;
  readonly title: string;
  readonly summary: string;
  readonly sections: readonly Section[];
  readonly glossary: readonly (readonly [term: TermKey, definition: string])[];
  readonly quiz: Quiz;
}
