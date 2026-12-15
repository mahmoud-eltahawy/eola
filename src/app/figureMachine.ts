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

export type FigurePhase = 'idle' | 'confirm' | 'task';

export interface FigureState {
  readonly phase: FigurePhase;
  /** Page scrolling must be locked (animation playing, or a checkpoint pending). */
  readonly lock: boolean;
  /** The checkpoint card is on screen. */
  readonly revealed: boolean;
  readonly passed: boolean;
  /** A wrong answer happened: the confirmation shows the explanation. */
  readonly failedOnce: boolean;
  readonly playing: boolean;
  readonly hasCheckpoint: boolean;
}

export type FigureEvent =
  | { readonly type: 'status'; readonly phase: 'playing' | 'paused' | 'finished' }
  | { readonly type: 'sceneChanged'; readonly hasCheckpoint: boolean; readonly passed: boolean; readonly animate: boolean }
  | { readonly type: 'confirm' }
  | { readonly type: 'pick'; readonly correct: boolean }
  | { readonly type: 'pass' }
  | { readonly type: 'replay' };

/** Side effects the UI applies for a transition (the machine itself touches nothing). */
export type FigureEffect = 'lock' | 'unlock' | 'hideText' | 'showText' | 'offerConfirm' | 'passed';

export const initialFigureState: FigureState = {
  phase: 'idle',
  lock: false,
  revealed: false,
  passed: false,
  failedOnce: false,
  playing: false,
  hasCheckpoint: false,
};

/** A checkpoint is pending: it exists, has not passed, and its card is showing. */
const gatePending = (s: FigureState): boolean => s.hasCheckpoint && !s.passed && s.phase !== 'idle';

const relock = (s: FigureState): FigureState => ({ ...s, lock: s.playing || gatePending(s) });

const passed = (s: FigureState): FigureState => ({
  ...s, phase: 'idle', revealed: false, passed: true, failedOnce: false, lock: false,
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
          return { ...done, phase: 'confirm', revealed: true, lock: true };
        }
      }
    // status is handled by the exhaustive inner switch above
    case 'sceneChanged': {
      const phase: FigurePhase = !event.animate && event.hasCheckpoint && !event.passed ? 'confirm' : 'idle';
      return {
        phase,
        lock: event.animate || phase === 'confirm',
        revealed: phase !== 'idle',
        passed: event.passed,
        failedOnce: false,
        playing: event.animate,
        hasCheckpoint: event.hasCheckpoint,
      };
    }
    case 'confirm':
      if (state.phase !== 'confirm') return state;
      return { ...state, phase: 'task', revealed: true, lock: true };
    case 'pick':
      if (state.phase !== 'task') return state;
      // A wrong pick hides the question, restores the text, and unlocks until the replay starts.
      return event.correct
        ? passed(state)
        : { ...state, phase: 'idle', revealed: false, failedOnce: true, lock: false };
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
    if (next.phase === 'task') out.push('hideText');
    else if (prev.phase === 'task') out.push('showText');
    if (prev.phase === 'idle' && next.phase === 'confirm') out.push('offerConfirm');
  }
  if ((event.type === 'pick' || event.type === 'pass') && !prev.passed && next.passed) out.push('passed');
  return out;
}
