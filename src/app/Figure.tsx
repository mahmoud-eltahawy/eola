import { createEffect, createMemo, createSignal, For, onCleanup, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { StageStatus } from '~/engine/clock';
import { Stage } from '~/engine/stage';
import type { Scene } from '~/engine/types';
import { setScrollLocked, watchScrollAttempts } from './scrollLock';
import { setParam, valuesFor } from './state';
import { statusLabel } from './ui';

function Controls(props: { readonly scene: Scene }): JSX.Element {
  return (
    <Show when={props.scene.controls.length > 0}>
      <div class="absolute inset-x-3 bottom-3 z-[8] grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-x-4 gap-y-1.5 rounded-xl bg-black/75 px-3.5 py-2.5 text-[13px] text-muted backdrop-blur-md [direction:ltr]">
        <For each={props.scene.controls}>
          {(c) => {
            const value = (): number => valuesFor(props.scene)[c.id] ?? c.value;
            return (
              <label class="grid grid-cols-[auto_1fr_auto] items-center gap-2">
                <span class="font-semibold text-fg">{c.label}</span>
                <input
                  class="w-full accent-accent"
                  type="range"
                  min={c.min}
                  max={c.max}
                  step={c.step}
                  value={value()}
                  onInput={(e) => { setParam(props.scene.id, c.id, e.currentTarget.valueAsNumber); }}
                />
                <output class="min-w-[2.2em] text-end font-mono text-accent">{value()}</output>
              </label>
            );
          }}
        </For>
      </div>
    </Show>
  );
}

/** Sticky figure: Solid owns the markup, the `Stage` (three.js) owns the pixels. */
export function Figure(props: { readonly scene: Scene | undefined; readonly onSkipToNext: () => void }): JSX.Element {
  const [host, setHost] = createSignal<HTMLDivElement | undefined>(undefined);
  const [canvas, setCanvas] = createSignal<HTMLCanvasElement | undefined>(undefined);
  const [stage, setStage] = createSignal<Stage | undefined>(undefined);
  const [error, setError] = createSignal<string | undefined>(undefined);
  const [status, setStatus] = createSignal<StageStatus>({ phase: 'finished', fraction: 1 });
  const [skipVisible, setSkipVisible] = createSignal(false);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let springTimer: ReturnType<typeof setTimeout> | undefined;

  // Page scrolling is frozen only while an animation is actively playing (a paused one never traps the reader).
  const locked = createMemo(() => status().phase === 'playing');

  /** The lesson wrapper that rubber-bands (see App.tsx). */
  const rubberRoot = (): HTMLElement | undefined => {
    const root = host()?.closest('[data-rubber-root]');
    return root instanceof HTMLElement ? root : undefined;
  };

  const clearSpring = (): void => {
    if (springTimer !== undefined) {
      clearTimeout(springTimer);
      springTimer = undefined;
    }
  };

  /** Move the lesson like a rubber band; `spring` animates it back to rest and then cleans up. */
  const setShift = (px: number, spring: boolean): void => {
    const root = rubberRoot();
    if (root === undefined) return;
    clearSpring();
    if (px !== 0) {
      root.style.transition = '';
      root.style.willChange = 'transform';
      root.style.transform = `translateY(${px}px)`;
      return;
    }
    if (!spring || reducedMotion) {
      root.style.transition = '';
      root.style.willChange = '';
      root.style.transform = '';
      return;
    }
    root.style.transition = 'transform 380ms cubic-bezier(.22,.9,.3,1.25)';
    root.style.transform = 'translateY(0px)';
    springTimer = setTimeout(() => { setShift(0, false); }, 420);
  };

  createEffect(locked, (isLocked) => {
    setScrollLocked(isLocked);
    if (!isLocked) return;
    const stop = watchScrollAttempts({
      onDrive: (shift) => { if (!reducedMotion) setShift(shift, false); },
      onRelease: () => { setShift(0, true); setSkipVisible(true); },
    });
    return () => {
      stop();
      setShift(0, false);
      setSkipVisible(false);
    };
  });
  onCleanup(() => { setScrollLocked(false); clearSpring(); });

  const animated = (): boolean => (props.scene?.controls.length ?? 1) === 0;

  // Create the stage once both elements exist; the returned cleanup tears it down.
  createEffect(
    () => [host(), canvas()] as const,
    ([h, c]) => {
      if (h === undefined || c === undefined) return undefined;
      const made = Stage.create(c, h, { onError: setError, onStatus: setStatus });
      if (!made.ok) { setError(made.error); return undefined; }
      const s = made.value;
      setStage(s);
      const ro = new ResizeObserver(() => { s.resize(); });
      ro.observe(h);
      return () => { ro.disconnect(); s.dispose(); setStage(undefined); };
    },
  );

  createEffect(
    () => [stage(), props.scene] as const,
    ([s, scene]) => { if (s !== undefined && scene !== undefined) s.setScene(scene); },
  );

  createEffect(
    () => [stage(), props.scene === undefined ? undefined : valuesFor(props.scene)] as const,
    ([s, values]) => { if (s !== undefined && values !== undefined) s.setParams(values); },
  );

  return (
    <section class="sticky top-[52px] z-[5] -mx-1 h-[40vh] self-start md:top-[60px] md:mx-0 md:my-2 md:h-[calc(100vh-76px)]">
      <div class="relative h-full overflow-hidden rounded-[14px] border border-line" ref={(el) => { setHost(el); }}>
        <canvas class="absolute inset-0 block size-full cursor-grab touch-none" ref={(el) => { setCanvas(el); }} />
        <Show when={props.scene}>{(s) => <div class="pointer-events-none absolute top-4 left-1/2 z-[6] -translate-x-1/2 rounded-[7px] bg-black/50 px-5 py-2 text-[15px] font-semibold tracking-wide whitespace-nowrap text-accent backdrop-blur-md">{s().title}</div>}</Show>
        <Show when={statusLabel(status()) !== ''}>
          <div class="pointer-events-none absolute start-3 bottom-3 z-[7] rounded-full bg-black/60 px-3 py-1 text-xs text-muted">
            {statusLabel(status())}
          </div>
        </Show>
        <Show when={status().phase === 'finished' && animated()}>
          <button
            class="absolute end-3 top-3 z-[7] cursor-pointer rounded-full border border-white/12 bg-black/60 px-3 py-1 text-xs text-fg hover:bg-black/80"
            onClick={() => { stage()?.replay(); }}
          >
            ↻ أعد العرض
          </button>
        </Show>
        {/* Offers a way out after the reader tried to scroll during a playing animation. */}
        <Show when={skipVisible() && status().phase === 'playing'}>
          <button
            class="skip-pop absolute end-3 top-3 z-[9] cursor-pointer rounded-full border border-white/15 bg-bad px-3 py-1 text-xs font-semibold text-bg hover:bg-bad-hover"
            onClick={() => {
              setSkipVisible(false);
              setShift(0, false);
              stage()?.skip();
              props.onSkipToNext();
            }}
          >
            تخطَّ الحركة
          </button>
        </Show>
        {/* progress of the current animation (always left-to-right) */}
        <div class="pointer-events-none absolute inset-x-0 bottom-0 z-[7] h-1 bg-white/10 [direction:ltr]">
          <div class="h-full bg-accent" style={{ width: `${status().fraction * 100}%` }} />
        </div>
        <Show when={error()}>{(m) => <div class="absolute inset-0 z-20 flex items-center justify-center bg-bg/90 text-sm text-muted">{m()}</div>}</Show>
      </div>
      <Show when={props.scene}>{(s) => <Controls scene={s()} />}</Show>
    </section>
  );
}
