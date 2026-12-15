/**
 * Pure state machine for the figure and its comprehension gate.
 *
 * The imperative mirrors that used to live in `Figure.tsx` (phase / playing / passed / locked)
 * are one state value here, and every transition is a pure function of (state, event), so the
 * whole gate is testable without a DOM, a canvas or Solid.
 *
 * Invariants:
 * - `revealed` is true exactly when the checkpoint card is on screen (`phase !== 'idle'`);
 * - `lock` is true while the animation plays or while a checkpoint is pending;
 * - a passed checkpoint never locks, and never re-offers its question.
 */

export type FigurePhase = 'idle' | 'confirm' | 'task' | 'feedback' | 'review';

export interface FigureState {
  readonly phase: FigurePhase;
  /** Page scrolling must be locked (animation playing, or a checkpoint pending). */
  readonly lock: boolean;
  /** The checkpoint card is on screen. */
  readonly revealed: boolean;
  readonly passed: boolean;
  /** Wrong answers for the current gate: the feedback card and then the hint use it. */
  readonly attempts: number;
  /** The answer picked on the last wrong attempt (shown as wrong, never as correct). */
  readonly picked: number | undefined;
  readonly playing: boolean;
  readonly hasCheckpoint: boolean;
}

export type FigureEvent =
  | { readonly type: 'status'; readonly phase: 'playing' | 'paused' | 'finished' }
  | { readonly type: 'sceneChanged'; readonly hasCheckpoint: boolean; readonly passed: boolean; readonly animate: boolean }
  | { readonly type: 'confirm' }
  | { readonly type: 'pick'; readonly correct: boolean; readonly index: number }
  | { readonly type: 'pass' }
  | { readonly type: 'replay' }
  | { readonly type: 'review' }
  | { readonly type: 'dismissReview' };

/** Side effects the UI applies for a transition (the machine itself touches nothing). */
export type FigureEffect =
  | 'lock'
  | 'unlock'
  | 'hideText'
  | 'showText'
  | 'offerConfirm'
  | 'focusCheckpoint'
  | 'focusFeedback'
  | 'focusSection'
  | 'focusReview'
  | 'announceReveal'
  | 'announceQuestion'
  | 'announceFail'
  | 'announceReview'
  | 'passed';

export const initialFigureState: FigureState = {
  phase: 'idle',
  lock: false,
  revealed: false,
  passed: false,
  attempts: 0,
  picked: undefined,
  playing: false,
  hasCheckpoint: false,
};

/**
 * Scrolling is locked only while an animation is actually playing. A pending checkpoint
 * does not trap the page: `canActivateSection` prevents skipping it, so reading stays free.
 */
const relock = (s: FigureState): FigureState => ({ ...s, lock: s.playing });

const passed = (s: FigureState): FigureState => ({
  ...s, phase: 'idle', revealed: false, passed: true, attempts: 0, picked: undefined, lock: false,
});

export function reduce(state: FigureState, event: FigureEvent): FigureState {
  switch (event.type) {
    case 'status':
      switch (event.phase) {
        case 'playing':
          return { ...state, playing: true, lock: true };
        case 'paused':
          return relock({ ...state, playing: false });
        case 'finished': {
          const done = { ...state, playing: false };
          // The animation is over: offer the green confirmation, never the question straight away.
          if (!done.hasCheckpoint || done.passed || done.phase !== 'idle') return relock(done);
          return { ...done, phase: 'confirm', revealed: true, lock: false };
        }
      }
    // status is handled by the exhaustive inner switch above
    case 'sceneChanged': {
      const phase: FigurePhase = !event.animate && event.hasCheckpoint && !event.passed ? 'confirm' : 'idle';
      return {
        phase,
        lock: event.animate,
        revealed: phase !== 'idle',
        passed: event.passed,
        attempts: 0,
        picked: undefined,
        playing: event.animate,
        hasCheckpoint: event.hasCheckpoint,
      };
    }
    case 'confirm':
      if (state.phase !== 'confirm') return state;
      return { ...state, phase: 'task', revealed: true, lock: false };
    case 'pick':
      if (state.phase !== 'task') return state;
      // A wrong pick keeps the card up with feedback; the page stays readable.
      return event.correct
        ? passed(state)
        : { ...state, phase: 'feedback', revealed: true, attempts: state.attempts + 1, picked: event.index, lock: false };
    case 'review':
      return state.phase === 'feedback' ? { ...state, phase: 'review', revealed: true, lock: false } : state;
    case 'dismissReview':
      return state.phase === 'review' ? { ...state, phase: 'feedback', revealed: true, lock: false } : state;
    case 'pass':
      return state.passed ? state : passed(state);
    case 'replay':
      return { ...state, phase: 'idle', revealed: false, playing: true, lock: true };
  }
}

/**
 * Effects for a transition. The event is needed to tell a real pass (flash + advance) from a
 * section switch that merely lands on an already-passed checkpoint.
 */
export function effectsOf(event: FigureEvent, prev: FigureState, next: FigureState): readonly FigureEffect[] {
  const out: FigureEffect[] = [];
  if (prev.lock !== next.lock) out.push(next.lock ? 'lock' : 'unlock');
  if (prev.phase !== next.phase) {
    if (next.phase === 'task' || next.phase === 'feedback' || next.phase === 'review') out.push('hideText');
    else out.push('showText'); // the remaining phases are idle and confirm
    if (prev.phase === 'idle' && next.phase === 'confirm') out.push('offerConfirm');
  }
  if (next.phase === 'confirm' && prev.phase !== 'confirm') out.push('focusCheckpoint', 'announceReveal');
  if (next.phase === 'task' && prev.phase !== 'task') out.push('focusCheckpoint', 'announceQuestion');
  if (event.type === 'pick' && !event.correct) out.push('announceFail', 'focusFeedback');
  if (event.type === 'review') out.push('focusReview', 'announceReview');
  if (event.type === 'dismissReview') out.push('focusCheckpoint');
  if (event.type === 'replay' && prev.phase !== 'idle') out.push('focusSection');
  if ((event.type === 'pick' || event.type === 'pass') && !prev.passed && next.passed) out.push('passed');
  return out;
}
