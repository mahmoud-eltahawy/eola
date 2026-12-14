import { createEffect, createSignal, For, onCleanup, Show } from 'solid-js';
import { Portal, type JSX } from '@solidjs/web';
import type { StageStatus } from '~/engine/clock';
import { Stage } from '~/engine/stage';
import type { Scene } from '~/engine/types';
import type { Checkpoint, Section } from '~/content/types';
import { setScrollLocked, watchScrollAttempts } from './scrollLock';
import { setParam, valuesFor } from './state';
import { answerClass, statusLabel } from './ui';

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

interface FigureProps {
  readonly section: Section | undefined;
  readonly checkpointPassed: boolean;
  readonly onCheckpointPassed: () => void;
  /** Called after a checkpoint passes: the app moves to the next section. */
  readonly onAdvance: () => void;
  /** Text-column element of the active section: the checkpoint card renders there, not on the canvas. */
  readonly checkpointHost: () => HTMLElement | undefined;
}

type CheckPhase = 'idle' | 'confirm' | 'task';

/** Sticky figure: Solid owns the markup, the `Stage` (three.js) owns the pixels. */
export function Figure(props: FigureProps): JSX.Element {
  const [stage, setStage] = createSignal<Stage | undefined>(undefined);
  const [error, setError] = createSignal<string | undefined>(undefined);
  const [status, setStatus] = createSignal<StageStatus>({ phase: 'finished', fraction: 1 });
  const [skipVisible, setSkipVisible] = createSignal(false);
  const [phase, setPhase] = createSignal<CheckPhase>('idle');
  const [failedOnce, setFailedOnce] = createSignal(false);
  const [nudge, setNudge] = createSignal(false);
  const [passedFlash, setPassedFlash] = createSignal(false);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hostEl: HTMLElement | undefined;
  let canvasEl: HTMLCanvasElement | undefined;
  let teardownStage: (() => void) | undefined;
  let stopAttempts: (() => void) | undefined;
  // Local mirrors for imperative logic: Solid 2.0 applies signal writes at batch end, so an
  // event handler must never read a signal back after writing it.
  let locked = false;
  let playing = false;
  let phaseNow: CheckPhase = 'idle';
  let passedNow = false;
  let springTimer: ReturnType<typeof setTimeout> | undefined;
  let nudgeTimer: ReturnType<typeof setTimeout> | undefined;
  let flashTimer: ReturnType<typeof setTimeout> | undefined;

  const checkpoint = (): Checkpoint | undefined => props.section?.checkpoint;

  const animated = (): boolean => (props.section?.scene.controls.length ?? 1) === 0;

  /** The lesson wrapper that rubber-bands (see App.tsx). */
  const rubberRoot = (): HTMLElement | undefined => {
    const root = hostEl?.closest('[data-rubber-root]');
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

  const nudgePanel = (): void => {
    setNudge(true);
    if (nudgeTimer !== undefined) clearTimeout(nudgeTimer);
    nudgeTimer = setTimeout(() => { setNudge(false); }, 600);
  };

  /** Apply the lock for the current reasons (animation playing, or a checkpoint in progress). */
  const applyLock = (want: boolean): void => {
    if (want === locked) return;
    locked = want;
    if (want) {
      setScrollLocked(true);
      stopAttempts = watchScrollAttempts({
        onDrive: (shift) => { if (!reducedMotion) setShift(shift, false); },
        onRelease: () => {
          setShift(0, true);
          if (playing) setSkipVisible(true);
          else if (phaseNow !== 'idle') nudgePanel();
        },
      });
      return;
    }
    stopAttempts?.();
    stopAttempts = undefined;
    setShift(0, false);
    setSkipVisible(false);
    setScrollLocked(false);
  };

  const wantLock = (): boolean => playing || (checkpoint() !== undefined && !passedNow && phaseNow !== 'idle');
  const syncLock = (): void => { applyLock(wantLock()); };

  const setPhaseBoth = (next: CheckPhase): void => {
    phaseNow = next;
    setPhase(next);
  };

  /** Hide the lesson text while the question is on screen (so it cannot be answered by copying it). */
  const markHost = (on: boolean): void => {
    const host = props.checkpointHost();
    if (host === undefined) return;
    if (on) host.setAttribute('data-checkpoint', 'task');
    else host.removeAttribute('data-checkpoint');
  };

  const endTask = (): void => {
    setPhaseBoth('idle');
    markHost(false);
  };

  /** Animation is over: offer the green confirmation button (never the question straight away). */
  const offerConfirm = (): void => {
    if (checkpoint() === undefined || passedNow || phaseNow !== 'idle') return;
    setPhaseBoth('confirm');
    requestAnimationFrame(scrollToCheckpoint);
  };

  /** Bring the freshly revealed card into view (instant scroll works while the page is locked). */
  const scrollToCheckpoint = (): void => {
    const card = document.querySelector('[data-checkpoint-slot]');
    if (!(card instanceof HTMLElement)) return;
    const r = card.getBoundingClientRect();
    if (r.top >= 0 && r.bottom <= window.innerHeight) return;
    card.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  };

  const startTask = (): void => {
    if (phaseNow !== 'confirm') return;
    setPhaseBoth('task');
    markHost(true);
  };

  const pass = (): void => {
    passedNow = true;
    endTask();
    setFailedOnce(false);
    setPassedFlash(true);
    if (flashTimer !== undefined) clearTimeout(flashTimer);
    flashTimer = setTimeout(() => { setPassedFlash(false); }, 1400);
    props.onCheckpointPassed();
    syncLock();
    props.onAdvance();
  };

  /** A wrong pick: the question disappears, the text returns, and the animation replays. */
  const fail = (): void => {
    setFailedOnce(true);
    endTask();
    stage()?.replay();
    syncLock();
  };

  const choose = (i: number): void => {
    const cp = checkpoint();
    if (cp === undefined || passedNow) return;
    if (i === cp.correct) pass();
    else fail();
  };

  const caption = (): string => {
    if (phase() === 'confirm') return 'شاهدت الحركة: أكّد فهمك للمتابعة';
    if (phase() === 'task') return 'أجب على السؤال للمتابعة';
    return statusLabel(status());
  };

  // The Stage pushes its status (every frame while playing): react to the edges right here.
  const onStatus = (next: StageStatus): void => {
    playing = next.phase === 'playing';
    setStatus(next);
    if (next.phase === 'finished') offerConfirm();
    syncLock();
  };

  // Create the stage as soon as both DOM elements exist (ref callbacks, in either order).
  const mountStage = (): void => {
    if (hostEl === undefined || canvasEl === undefined || teardownStage !== undefined) return;
    const made = Stage.create(canvasEl, hostEl, { onError: setError, onStatus });
    if (!made.ok) { setError(made.error); return; }
    const s = made.value;
    setStage(s);
    const ro = new ResizeObserver(() => { s.resize(); });
    ro.observe(hostEl);
    teardownStage = () => { ro.disconnect(); s.dispose(); setStage(undefined); };
  };

  // Prop → three.js glue: the one place an effect is the right tool (Stage is not reactive).
  createEffect(
    () => [stage(), props.section] as const,
    ([s, section]) => {
      passedNow = props.checkpointPassed;
      setFailedOnce(false);
      setPhaseBoth('idle');
      markHost(false);
      setSkipVisible(false);
      setPassedFlash(false);
      setNudge(false);
      if (s !== undefined && section !== undefined) s.setScene(section.scene);
      // A repeated scene id does not re-emit status: offer the checkpoint for anything not playing.
      if (!playing) offerConfirm();
      syncLock();
    },
  );

  createEffect(
    () => [stage(), props.section === undefined ? undefined : valuesFor(props.section.scene)] as const,
    ([s, values]) => { if (s !== undefined && values !== undefined) s.setParams(values); },
  );

  onCleanup(() => {
    stopAttempts?.();
    teardownStage?.();
    markHost(false);
    setScrollLocked(false);
    clearSpring();
    if (nudgeTimer !== undefined) clearTimeout(nudgeTimer);
    if (flashTimer !== undefined) clearTimeout(flashTimer);
  });

  return (
    <section class="sticky top-[52px] z-[5] -mx-1 h-[40vh] self-start md:top-[60px] md:mx-0 md:my-2 md:h-[calc(100vh-76px)]">
      <div class="relative h-full overflow-hidden rounded-[14px] border border-line" ref={(el) => { hostEl = el; mountStage(); }}>
        <canvas class="absolute inset-0 block size-full cursor-grab touch-none" ref={(el) => { canvasEl = el; mountStage(); }} />
        <Show when={props.section}>{(s) => <div class="pointer-events-none absolute top-4 left-1/2 z-[6] -translate-x-1/2 rounded-[7px] bg-black/50 px-5 py-2 text-[15px] font-semibold tracking-wide whitespace-nowrap text-accent backdrop-blur-md">{s().scene.title}</div>}</Show>
        <Show when={caption() !== ''}>
          <div class="pointer-events-none absolute start-3 bottom-3 z-[7] rounded-full bg-black/60 px-3 py-1 text-xs text-muted">
            {caption()}
          </div>
        </Show>
        <Show when={status().phase === 'finished' && animated() && phase() === 'idle'}>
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
            }}
          >
            تخطَّ الحركة
          </button>
        </Show>
        {/* The checkpoint card lives in the lesson text (Portal): confirm first, then the question. */}
        <Show when={phase() !== 'idle'}>
          <Show when={props.checkpointHost()}>
            {(mount) => (
              <Portal mount={mount()}>
                <div data-checkpoint-slot class={`my-4 rounded-xl border p-4 ${nudge() ? 'border-bad ring-2 ring-bad/60' : 'border-line'} bg-panel/70`}>
                  <Show when={phase() === 'confirm'}>
                    <button
                      class="w-full cursor-pointer rounded-lg bg-ok px-4 py-2.5 text-sm font-semibold text-bg hover:bg-ok/80"
                      onClick={() => { startTask(); }}
                    >
                      فهمت، أظهر السؤال
                    </button>
                    <Show when={failedOnce() ? checkpoint() : undefined}>
                      {(cp) => <div class="rich mt-3 text-xs text-muted" innerHTML={cp().explanation} />}
                    </Show>
                  </Show>
                  <Show when={phase() === 'task' && checkpoint()}>
                    {(cp) => (
                      <>
                        <div class="mb-2 text-[11px] font-semibold tracking-[.12em] text-accent">تحقّق من فهمك</div>
                        <div class="rich mb-2 text-sm leading-[1.7]" innerHTML={cp().question} />
                        <div class="flex flex-col gap-1.5">
                          <For each={cp().answers}>
                            {(a, i) => (
                              <button class={answerClass('idle')} onClick={() => { choose(i()); }} innerHTML={a} />
                            )}
                          </For>
                        </div>
                      </>
                    )}
                  </Show>
                </div>
              </Portal>
            )}
          </Show>
        </Show>
        <Show when={passedFlash()}>
          <div class="absolute inset-x-3 bottom-5 z-10 rounded-xl border border-ok/40 bg-ok/15 p-3 text-center text-sm font-semibold text-ok">
            ✓ أحسنت، تابع القراءة
          </div>
        </Show>
        {/* progress of the current animation (always left-to-right) */}
        <div class="pointer-events-none absolute inset-x-0 bottom-0 z-[7] h-1 bg-white/10 [direction:ltr]">
          <div class="h-full bg-accent" style={{ width: `${status().fraction * 100}%` }} />
        </div>
        <Show when={error()}>{(m) => <div class="absolute inset-0 z-20 flex items-center justify-center bg-bg/90 text-sm text-muted">{m()}</div>}</Show>
      </div>
      <Show when={props.section}>{(s) => <Controls scene={s().scene} />}</Show>
    </section>
  );
}
