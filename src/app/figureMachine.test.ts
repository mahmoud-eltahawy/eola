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
  { type: 'pick', correct: true },
  { type: 'pick', correct: false },
  { type: 'pass' },
  { type: 'replay' },
];

describe('figureMachine', () => {
  test('starts idle, unlocked, nothing revealed', () => {
    expect(initialFigureState).toEqual({
      phase: 'idle', lock: false, revealed: false, passed: false, failedOnce: false, playing: false, hasCheckpoint: false,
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

  test('finishing with a pending checkpoint offers the confirmation and stays locked', () => {
    const s = reduce(
      reduce(initialFigureState, { type: 'sceneChanged', hasCheckpoint: true, passed: false, animate: true }),
      { type: 'status', phase: 'finished' },
    );
    expect(s.phase).toBe('confirm');
    expect(s.revealed).toBe(true);
    expect(s.lock).toBe(true);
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

  test('pausing keeps the lock while the checkpoint card is showing', () => {
    const s = reduce(confirmState(), { type: 'status', phase: 'paused' });
    expect(s.phase).toBe('confirm');
    expect(s.lock).toBe(true);
  });

  test('confirm reveals the question only from the confirmation phase', () => {
    expect(reduce(initialFigureState, { type: 'confirm' })).toBe(initialFigureState);
    const s = reduce(confirmState(), { type: 'confirm' });
    expect(s).toMatchObject({ phase: 'task', revealed: true, lock: true });
  });

  test('a correct pick passes, unlocks and hides the card', () => {
    const s = reduce(taskState(), { type: 'pick', correct: true });
    expect(s).toMatchObject({ phase: 'idle', revealed: false, passed: true, failedOnce: false, lock: false });
  });

  test('a wrong pick fails to idle; replay locks again; finishing re-offers with the explanation', () => {
    const failed = reduce(taskState(), { type: 'pick', correct: false });
    expect(failed).toMatchObject({ phase: 'idle', revealed: false, failedOnce: true, lock: false, passed: false });
    const replaying = reduce(failed, { type: 'replay' });
    expect(replaying).toMatchObject({ phase: 'idle', playing: true, lock: true, failedOnce: true });
    const finished = reduce(replaying, { type: 'status', phase: 'finished' });
    expect(finished).toMatchObject({ phase: 'confirm', failedOnce: true, lock: true });
  });

  test('scene switch mid-gate resets the gate (and the text comes back)', () => {
    const midTask = taskState();
    const next = reduce(midTask, { type: 'sceneChanged', hasCheckpoint: true, passed: false, animate: true });
    expect(next).toMatchObject({ phase: 'idle', revealed: false, failedOnce: false, passed: false, playing: true });
    const effects = effectsOf({ type: 'sceneChanged', hasCheckpoint: true, passed: false, animate: true }, midTask, next);
    expect(effects).toContain('showText');
  });

  test('scene switch to an already watched scene offers the confirmation immediately', () => {
    const s = reduce(initialFigureState, { type: 'sceneChanged', hasCheckpoint: true, passed: false, animate: false });
    expect(s).toMatchObject({ phase: 'confirm', revealed: true, lock: true, playing: false });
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
    expect(effectsOf({ type: 'status', phase: 'finished' }, withGate, confirm)).toEqual(['offerConfirm']);

    const task = reduce(confirm, { type: 'confirm' });
    expect(effectsOf({ type: 'confirm' }, confirm, task)).toEqual(['hideText']);

    const done = reduce(task, { type: 'pick', correct: true });
    expect(effectsOf({ type: 'pick', correct: true }, task, done)).toEqual(['unlock', 'showText', 'passed']);
  });

  test('effects: landing on a passed section does not fire the pass side effects', () => {
    const prev = initialFigureState;
    const next = reduce(prev, { type: 'sceneChanged', hasCheckpoint: true, passed: true, animate: false });
    expect(effectsOf({ type: 'sceneChanged', hasCheckpoint: true, passed: true, animate: false }, prev, next)).toEqual([]);
  });

  test('effects: failing does not announce a pass', () => {
    const task = taskState();
    const failed = reduce(task, { type: 'pick', correct: false });
    expect(effectsOf({ type: 'pick', correct: false }, task, failed)).toEqual(['unlock', 'showText']);
  });
});
