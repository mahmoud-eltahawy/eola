import type { ChapterId } from '~/core/chapterId';
import type { Html } from '~/core/markup';
import type { TermKey } from '~/core/terms';
import type { Scene } from '~/engine/types';

export interface ChoiceQuestion {
  readonly kind: 'choice';
  readonly question: Html;
  readonly answers: readonly Html[];
  /** Index into `answers`. */
  readonly correct: number;
  readonly explanation: Html;
}
export interface BooleanQuestion {
  readonly kind: 'boolean';
  readonly question: Html;
  readonly correct: boolean;
  readonly explanation: Html;
}
export type Question = ChoiceQuestion | BooleanQuestion;
export interface Quiz { readonly passThreshold: number; readonly questions: readonly Question[] }

/** A lesson section: prose (authored in `lesson.md`, formatted at load) bound to a canvas scene. */
export interface Section { readonly scene: Scene; readonly title: string; readonly body: Html }

export interface Chapter {
  readonly id: ChapterId;
  readonly chapter: string;
  readonly title: string;
  readonly summary: Html;
  readonly sections: readonly Section[];
  readonly glossary: readonly (readonly [term: TermKey, definition: Html])[];
  readonly quiz: Quiz;
}
