import { clamp } from '~/core/math';

/** Animation clock: plays once, can be paused, ends in a `finished` state. Pure and immutable. */
export interface Clock {
  readonly t: number;
  readonly duration: number;
  readonly playing: boolean;
  readonly finished: boolean;
}

export type StageStatus =
  | { readonly phase: 'playing'; readonly fraction: number }
  | { readonly phase: 'paused'; readonly fraction: number }
  | { readonly phase: 'finished'; readonly fraction: 1 };

/** `animate: false` starts at the final frame (already seen, interactive, or reduced motion). */
export const startClock = (duration: number, animate: boolean): Clock =>
  animate
    ? { t: 0, duration, playing: true, finished: false }
    : { t: duration, duration, playing: false, finished: true };

/** Advance by `dt` seconds (negative values are ignored). Stops exactly at `duration`. */
export function advance(c: Clock, dt: number): Clock {
  if (c.finished || !c.playing) return c;
  const t = Math.min(c.t + Math.max(0, dt), c.duration);
  const finished = t >= c.duration;
  return { ...c, t, finished, playing: !finished };
}

export const toggle = (c: Clock): Clock => (c.finished ? c : { ...c, playing: !c.playing });

/** Jump straight to the final frame (skipping the rest of the animation). */
export const finish = (c: Clock): Clock => (c.finished ? c : { t: c.duration, duration: c.duration, playing: false, finished: true });

export const replay = (c: Clock): Clock => startClock(c.duration, true);

export function statusOf(c: Clock): StageStatus {
  if (c.finished) return { phase: 'finished', fraction: 1 };
  const fraction = c.duration > 0 ? clamp(c.t / c.duration, 0, 1) : 1;
  return c.playing ? { phase: 'playing', fraction } : { phase: 'paused', fraction };
}
