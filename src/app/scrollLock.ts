import { clamp } from '~/core/math';

/**
 * Freeze / release page scrolling. The window itself scrolls, so `overflow-hidden` on <html> is enough
 * (the scrollbar gutter is reserved in app.css, so the layout does not jump).
 */
let lockedNow = false;

export function setScrollLocked(locked: boolean): void {
  lockedNow = locked;
  document.documentElement.classList.toggle('overflow-hidden', locked);
}

/** True while the page is locked (a playing animation or a pending checkpoint). */
export const isScrollLocked = (): boolean => lockedNow;

/** Longest rubber-band travel in pixels. */
export const MAX_BAND = 56;
/** Attempt (px) at which the band has travelled ~63% of `MAX_BAND`. */
const BAND_SCALE = 120;
/** The cumulative attempt is clamped so the damping stays well-behaved. */
const MAX_ATTEMPT = 600;
const WHEEL_IDLE_MS = 160;
const KEY_IDLE_MS = 260;
const KEY_STEP = 240;
/** A touch that moves less than this is a tap, not a scroll attempt. */
const TOUCH_SLOP = 8;

/**
 * Damped rubber-band shift (a CSS `translateY`) for a scroll attempt:
 * the content follows the intent by at most `MAX_BAND` px, then springs back.
 * A positive attempt means "scrolling down", so the content moves up (negative).
 */
export function rubberBandOffset(attempt: number): number {
  if (attempt === 0) return 0;
  const damped = MAX_BAND * (1 - Math.exp(-Math.abs(attempt) / BAND_SCALE));
  return attempt < 0 ? damped : -damped;
}

export interface AttemptHooks {
  /** Called with the current band shift while the reader keeps trying to scroll. */
  readonly onDrive: (shift: number) => void;
  /** Called once when the gesture ends: spring back and offer the escape hatch. */
  readonly onRelease: () => void;
}

const wheelPixels = (e: WheelEvent): number => {
  if (e.deltaMode === 1) return e.deltaY * 16; // lines
  if (e.deltaMode === 2) return e.deltaY * window.innerHeight; // pages
  return e.deltaY; // pixels
};

/** Scroll intent of a key press, in pixels (0 = not a scrolling key). */
const keyStep = (key: string): number => {
  switch (key) {
    case 'ArrowDown': case 'PageDown': case 'End': case ' ': return KEY_STEP;
    case 'ArrowUp': case 'PageUp': case 'Home': return -KEY_STEP;
    default: return 0;
  }
};

/** Focus is in a control: its keys belong to the control, not to the page. */
const isInteractive = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  target.closest('input, textarea, select, button, a[href], [contenteditable]') !== null;

/** The canvas (pan / orbit) and sliders own their touches. */
const ownsTouch = (target: EventTarget | null): boolean =>
  target instanceof Element && target.closest('canvas, input, textarea, select, button') !== null;

/**
 * Observe scroll attempts while the page is locked (the lock itself keeps blocking native scrolling):
 * damp the lesson like a rubber band and report the release. Returns a stop function.
 */
export function watchScrollAttempts(hooks: AttemptHooks): () => void {
  const abort = new AbortController();
  const { signal } = abort;
  let attempt = 0;
  let idle: ReturnType<typeof setTimeout> | undefined;
  let touchStart: number | undefined;

  const clearIdle = (): void => {
    if (idle !== undefined) {
      clearTimeout(idle);
      idle = undefined;
    }
  };

  const release = (): void => {
    clearIdle();
    touchStart = undefined;
    if (attempt === 0) return;
    attempt = 0;
    hooks.onRelease();
  };

  const drive = (next: number, idleMs: number | undefined): void => {
    attempt = clamp(next, -MAX_ATTEMPT, MAX_ATTEMPT);
    hooks.onDrive(rubberBandOffset(attempt));
    clearIdle();
    if (idleMs !== undefined) idle = setTimeout(release, idleMs);
  };

  const onWheel = (e: WheelEvent): void => {
    drive(attempt + wheelPixels(e), WHEEL_IDLE_MS);
  };

  const onKeyDown = (e: KeyboardEvent): void => {
    if (isInteractive(e.target)) return;
    const step = keyStep(e.key);
    if (step === 0) return;
    drive(attempt + step, KEY_IDLE_MS);
  };

  const onTouchStart = (e: TouchEvent): void => {
    if (ownsTouch(e.target)) return;
    const t = e.touches[0];
    touchStart = t === undefined ? undefined : t.clientY;
  };

  const onTouchMove = (e: TouchEvent): void => {
    const t = e.touches[0];
    if (touchStart === undefined || t === undefined) return;
    const dy = touchStart - t.clientY; // dragging up = scrolling down
    if (Math.abs(dy) < TOUCH_SLOP) return;
    drive(dy, undefined);
  };

  window.addEventListener('wheel', onWheel, { passive: true, signal });
  window.addEventListener('keydown', onKeyDown, { signal });
  window.addEventListener('touchstart', onTouchStart, { passive: true, signal });
  window.addEventListener('touchmove', onTouchMove, { passive: true, signal });
  window.addEventListener('touchend', release, { signal });
  window.addEventListener('touchcancel', release, { signal });

  return () => {
    abort.abort();
    clearIdle();
  };
}
