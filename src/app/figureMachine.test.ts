import { describe, expect, test } from 'bun:test';
import {
  effectsOf, initialFigureState, reduce,
  type FigureEvent, type FigureState,
} from './figureMachine';

/** A section with a checkpoint, animation finished, confirmation showing. */
const confirmState = (overrides: Partial<FigureState> = {}): FigureState => {
  const scene = reduce(initialFigureState, { type: 'sceneChanged', hasCheckpoint: true, passed: false, animate: true });
  return { ...reduce(scene, { type: 'status', phase: 'finished' }), ...overrides };
};

const taskState = (): FigureState => reduce(confirmState(), { type: 'confirm' });

const events: readonly FigureEvent[] = [
  { type: 'status', phase: 'playing' },
  { type: 'status', phase: 'paused' },
  { type: 'status', phase: 'finished' },
  { type: 'sceneChanged', hasCheckpoint: true, passed: false, animate: true },
  { type: 'sceneChanged', hasCheckpoint: true, passed: true, animate: false },
  { type: 'sceneChanged', hasCheckpoint: false, passed: false, animate: false },
  { type: 'confirm' },
  { type: 'pick', correct: true, index: 0 },
  { type: 'pick', correct: false, index: 1 },
  { type: 'pass' },
  { type: 'replay' },
  { type: 'review' },
  { type: 'dismissReview' },
];

describe('figureMachine', () => {
  test('starts idle, unlocked, nothing revealed', () => {
    expect(initialFigureState).toEqual({
      phase: 'idle', lock: false, revealed: false, passed: false, attempts: 0, picked: undefined, playing: false, hasCheckpoint: false,
    });
  });

  test('invariant: revealed exactly when the card is on screen', () => {
    let states: FigureState[] = [initialFigureState];
    for (let depth = 0; depth < 3; depth += 1) {
      states = states.flatMap((s) => events.map((e) => reduce(s, e)));
      for (const s of states) expect(s.revealed).toBe(s.phase !== 'idle');
    }
  });

  test('playing locks the page even without a checkpoint', () => {
    const s = reduce(initialFigureState, { type: 'status', phase: 'playing' });
    expect(s.playing).toBe(true);
    expect(s.lock).toBe(true);
  });

  test('finishing with a pending checkpoint offers the confirmation without trapping the page', () => {
    const s = reduce(
      reduce(initialFigureState, { type: 'sceneChanged', hasCheckpoint: true, passed: false, animate: true }),
      { type: 'status', phase: 'finished' },
    );
    expect(s.phase).toBe('confirm');
    expect(s.revealed).toBe(true);
    expect(s.lock).toBe(false);
  });

  test('finishing without a checkpoint unlocks', () => {
    const s = reduce(
      reduce(initialFigureState, { type: 'sceneChanged', hasCheckpoint: false, passed: false, animate: true }),
      { type: 'status', phase: 'finished' },
    );
    expect(s).toMatchObject({ phase: 'idle', lock: false, playing: false });
  });

  test('finishing on an already passed checkpoint never re-offers the question', () => {
    const s = reduce(
      reduce(initialFigureState, { type: 'sceneChanged', hasCheckpoint: true, passed: true, animate: true }),
      { type: 'status', phase: 'finished' },
    );
    expect(s.phase).toBe('idle');
    expect(s.lock).toBe(false);
  });

  test('pausing releases the lock when no checkpoint is pending', () => {
    const playing = reduce(
      reduce(initialFigureState, { type: 'sceneChanged', hasCheckpoint: false, passed: false, animate: true }),
      { type: 'status', phase: 'playing' },
    );
    expect(reduce(playing, { type: 'status', phase: 'paused' }).lock).toBe(false);
  });

  test('pausing releases the lock while the checkpoint card is showing', () => {
    const s = reduce(confirmState(), { type: 'status', phase: 'paused' });
    expect(s.phase).toBe('confirm');
    expect(s.lock).toBe(false);
  });

  test('confirm reveals the question only from the confirmation phase', () => {
    expect(reduce(initialFigureState, { type: 'confirm' })).toBe(initialFigureState);
    const s = reduce(confirmState(), { type: 'confirm' });
    expect(s).toMatchObject({ phase: 'task', revealed: true, lock: false });
  });

  test('a correct pick passes, unlocks and hides the card', () => {
    const s = reduce(taskState(), { type: 'pick', correct: true, index: 0 });
    expect(s).toMatchObject({ phase: 'idle', revealed: false, passed: true, attempts: 0, picked: undefined, lock: false });
  });

  test('a wrong pick keeps the card and the lock, then replay re-offers the question', () => {
    const failed = reduce(taskState(), { type: 'pick', correct: false, index: 1 });
    expect(failed).toMatchObject({ phase: 'feedback', revealed: true, attempts: 1, picked: 1, lock: false, passed: false });
    const replaying = reduce(failed, { type: 'replay' });
    expect(replaying).toMatchObject({ phase: 'idle', revealed: false, playing: true, lock: true, attempts: 1 });
    const finished = reduce(replaying, { type: 'status', phase: 'finished' });
    expect(finished).toMatchObject({ phase: 'confirm', attempts: 1, lock: false });
    const back = reduce(finished, { type: 'confirm' });
    expect(back).toMatchObject({ phase: 'task', attempts: 1 });
  });

  test('review opens from feedback and returns to it', () => {
    const failed = reduce(taskState(), { type: 'pick', correct: false, index: 0 });
    const review = reduce(failed, { type: 'review' });
    expect(review).toMatchObject({ phase: 'review', revealed: true, lock: false, attempts: 1 });
    expect(reduce(review, { type: 'dismissReview' })).toMatchObject({ phase: 'feedback', revealed: true, lock: false, attempts: 1 });
    expect(reduce(taskState(), { type: 'review' }).phase).toBe('task');
  });

  test('scene switch mid-gate resets the gate (and the text comes back)', () => {
    const midTask = taskState();
    const next = reduce(midTask, { type: 'sceneChanged', hasCheckpoint: true, passed: false, animate: true });
    expect(next).toMatchObject({ phase: 'idle', revealed: false, attempts: 0, picked: undefined, passed: false, playing: true });
    const effects = effectsOf({ type: 'sceneChanged', hasCheckpoint: true, passed: false, animate: true }, midTask, next);
    expect(effects).toContain('showText');
  });

  test('scene switch to an already watched scene offers the confirmation immediately', () => {
    const s = reduce(initialFigureState, { type: 'sceneChanged', hasCheckpoint: true, passed: false, animate: false });
    expect(s).toMatchObject({ phase: 'confirm', revealed: true, lock: false, playing: false });
  });

  test('scene switch to a passed checkpoint stays idle and unlocked', () => {
    const s = reduce(confirmState(), { type: 'sceneChanged', hasCheckpoint: true, passed: true, animate: false });
    expect(s).toMatchObject({ phase: 'idle', passed: true, lock: false });
  });

  test('pass is idempotent and works from any pending phase', () => {
    const once = reduce(taskState(), { type: 'pass' });
    expect(once.passed).toBe(true);
    expect(reduce(once, { type: 'pass' })).toBe(once);
  });

  test('replay from idle restarts the animation locked', () => {
    const s = reduce(initialFigureState, { type: 'replay' });
    expect(s).toMatchObject({ phase: 'idle', playing: true, lock: true });
  });

  test('effects: lock / unlock / offerConfirm / hideText / showText / passed', () => {
    const idle = initialFigureState;
    const scene = reduce(idle, { type: 'sceneChanged', hasCheckpoint: false, passed: false, animate: false });
    const playing = reduce(scene, { type: 'status', phase: 'playing' });
    expect(effectsOf({ type: 'status', phase: 'playing' }, scene, playing)).toEqual(['lock']);

    const withGate = reduce(playing, { type: 'sceneChanged', hasCheckpoint: true, passed: false, animate: true });
    const confirm = reduce(withGate, { type: 'status', phase: 'finished' });
    expect(effectsOf({ type: 'status', phase: 'finished' }, withGate, confirm))
      .toEqual(['unlock', 'showText', 'offerConfirm', 'focusCheckpoint', 'announceReveal']);

    const task = reduce(confirm, { type: 'confirm' });
    expect(effectsOf({ type: 'confirm' }, confirm, task)).toEqual(['hideText', 'focusCheckpoint', 'announceQuestion']);

    const done = reduce(task, { type: 'pick', correct: true, index: 0 });
    expect(effectsOf({ type: 'pick', correct: true, index: 0 }, task, done)).toEqual(['showText', 'passed']);
  });

  test('effects: landing on a passed section does not fire the pass side effects', () => {
    const prev = initialFigureState;
    const next = reduce(prev, { type: 'sceneChanged', hasCheckpoint: true, passed: true, animate: false });
    expect(effectsOf({ type: 'sceneChanged', hasCheckpoint: true, passed: true, animate: false }, prev, next)).toEqual([]);
  });

  test('effects: failing does not announce a pass', () => {
    const task = taskState();
    const failed = reduce(task, { type: 'pick', correct: false, index: 0 });
    expect(effectsOf({ type: 'pick', correct: false, index: 0 }, task, failed))
      .toEqual(['hideText', 'announceFail', 'focusFeedback']);
    const review = reduce(failed, { type: 'review' });
    expect(effectsOf({ type: 'review' }, failed, review)).toEqual(['hideText', 'focusReview', 'announceReview']);
    expect(effectsOf({ type: 'dismissReview' }, review, reduce(review, { type: 'dismissReview' }))).toEqual(['hideText', 'focusCheckpoint']);
  });
});
