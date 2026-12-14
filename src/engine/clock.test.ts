import { describe, expect, test } from 'bun:test';
import { advance, replay, startClock, statusOf, toggle } from './clock';

describe('clock', () => {
  test('plays once and stops at the end (no looping)', () => {
    let c = startClock(2, true);
    expect(statusOf(c)).toEqual({ phase: 'playing', fraction: 0 });
    c = advance(c, 1);
    expect(statusOf(c)).toEqual({ phase: 'playing', fraction: 0.5 });
    c = advance(c, 5);
    expect(c.t).toBe(2);
    expect(statusOf(c)).toEqual({ phase: 'finished', fraction: 1 });
    expect(advance(c, 1)).toBe(c);
  });
  test('negative dt never moves time backwards', () => {
    const c = advance(startClock(2, true), -0.01);
    expect(c.t).toBe(0);
  });
  test('pause stops time (and is a "paused" status, not "playing")', () => {
    const p = toggle(advance(startClock(4, true), 1));
    expect(statusOf(p).phase).toBe('paused');
    expect(advance(p, 1)).toBe(p);
    expect(statusOf(toggle(p)).phase).toBe('playing');
  });
  test('already-seen / interactive scenes start finished; replay restarts', () => {
    const done = startClock(3, false);
    expect(statusOf(done)).toEqual({ phase: 'finished', fraction: 1 });
    expect(toggle(done)).toBe(done);
    expect(statusOf(replay(done))).toEqual({ phase: 'playing', fraction: 0 });
  });
});
