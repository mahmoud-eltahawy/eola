import { createEffect, createSignal, For, onCleanup, Show, untrack } from 'solid-js';
import { Portal, type JSX } from '@solidjs/web';
import type { StageStatus } from '~/engine/clock';
import { Stage } from '~/engine/stage';
import type { Scene } from '~/engine/types';
import type { Checkpoint, Section } from '~/content/types';
import { effectsOf, initialFigureState, reduce, type FigureEffect, type FigureEvent, type FigureState } from './figureMachine';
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

/** Sticky figure: Solid owns the markup, the `Stage` (three.js) owns the pixels. */
export function Figure(props: FigureProps): JSX.Element {
  const [stage, setStage] = createSignal<Stage | undefined>(undefined);
  const [error, setError] = createSignal<string | undefined>(undefined);
  const [status, setStatus] = createSignal<StageStatus>({ phase: 'finished', fraction: 1 });
  const [skipVisible, setSkipVisible] = createSignal(false);
  const [machine, setMachine] = createSignal<FigureState>(initialFigureState);
  // The reducer state itself: `dispatch` reads this, never the signal back, because signal writes
  // inside a computation (an effect, a batched event) are only visible after the batch flushes.
  let current: FigureState = initialFigureState;
  const [nudge, setNudge] = createSignal(false);
  const [passedFlash, setPassedFlash] = createSignal(false);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hostEl: HTMLElement | undefined;
  let canvasEl: HTMLCanvasElement | undefined;
  let teardownStage: (() => void) | undefined;
  let stopAttempts: (() => void) | undefined;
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

  /** Hide the lesson text while the question is on screen (so it cannot be answered by copying it). */
  const markHost = (on: boolean): void => {
    const host = untrack(() => props.checkpointHost());
    if (host === undefined) return;
    if (on) host.setAttribute('data-checkpoint', 'task');
    else host.removeAttribute('data-checkpoint');
  };

  /** Bring the freshly revealed card into view (instant scroll works while the page is locked). */
  const scrollToCheckpoint = (): void => {
    const card = document.querySelector('[data-checkpoint-slot]');
    if (!(card instanceof HTMLElement)) return;
    const r = card.getBoundingClientRect();
    if (r.top >= 0 && r.bottom <= window.innerHeight) return;
    card.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  };

  const lockScroll = (): void => {
    setScrollLocked(true);
    stopAttempts?.();
    stopAttempts = watchScrollAttempts({
      onDrive: (shift) => { if (!reducedMotion) setShift(shift, false); },
      onRelease: () => {
        setShift(0, true);
        // Read the machine now (never right after a write): the gesture ends long after the dispatch.
        const s = current;
        if (s.playing) setSkipVisible(true);
        else if (s.phase !== 'idle') nudgePanel();
      },
    });
  };

  const unlockScroll = (): void => {
    stopAttempts?.();
    stopAttempts = undefined;
    setShift(0, false);
    setSkipVisible(false);
    setScrollLocked(false);
  };

  const announcePassed = (): void => {
    setPassedFlash(true);
    if (flashTimer !== undefined) clearTimeout(flashTimer);
    flashTimer = setTimeout(() => { setPassedFlash(false); }, 1400);
    props.onCheckpointPassed();
    props.onAdvance();
  };

  const applyEffect = (effect: FigureEffect): void => {
    switch (effect) {
      case 'lock': lockScroll(); return;
      case 'unlock': unlockScroll(); return;
      case 'hideText': markHost(true); return;
      case 'showText': markHost(false); return;
      case 'offerConfirm': requestAnimationFrame(scrollToCheckpoint); return;
      case 'passed': announcePassed(); return;
    }
  };

  /**
   * The only way the machine changes: read the current state once, reduce, write, then apply the
   * transition's effects. Nothing reads a signal after writing it.
   */
  const dispatch = (event: FigureEvent): void => {
    const prev = current;
    const next = reduce(prev, event);
    if (next === prev) return;
    current = next;
    setMachine(next);
    for (const effect of effectsOf(event, prev, next)) applyEffect(effect);
  };

  // The Stage pushes its status (every frame while playing): react to the edges right here.
  const onStatus = (next: StageStatus): void => {
    setStatus(next);
    dispatch({ type: 'status', phase: next.phase });
  };

  const choose = (i: number): void => {
    const cp = checkpoint();
    const s = current;
    if (cp === undefined || s.passed || s.phase !== 'task') return;
    const correct = i === cp.correct;
    dispatch({ type: 'pick', correct });
    if (!correct) stage()?.replay();
  };

  const replay = (): void => {
    dispatch({ type: 'replay' });
    stage()?.replay();
  };

  const caption = (): string => {
    const s = machine();
    if (s.phase === 'confirm') return 'شاهدت الحركة: أكّد فهمك للمتابعة';
    if (s.phase === 'task') return 'أجب على السؤال للمتابعة';
    return statusLabel(status());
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
      const passed = untrack(() => props.checkpointPassed);
      const hasCheckpoint = untrack(() => checkpoint() !== undefined);
      setSkipVisible(false);
      setPassedFlash(false);
      setNudge(false);
      if (s === undefined || section === undefined) {
        dispatch({ type: 'sceneChanged', hasCheckpoint, passed, animate: false });
        return;
      }
      // Decide before `setScene` pushes its status, so nothing is read back after a write.
      dispatch({ type: 'sceneChanged', hasCheckpoint, passed, animate: s.willAnimate(section.scene) });
      s.setScene(section.scene);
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
        <Show when={status().phase === 'finished' && animated() && machine().phase === 'idle'}>
          <button
            class="absolute end-3 top-3 z-[7] cursor-pointer rounded-full border border-white/12 bg-black/60 px-3 py-1 text-xs text-fg hover:bg-black/80"
            onClick={() => { replay(); }}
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
        <Show when={machine().phase !== 'idle'}>
          <Show when={props.checkpointHost()}>
            {(mount) => (
              <Portal mount={mount()}>
                <div data-checkpoint-slot class={`my-4 rounded-xl border p-4 ${nudge() ? 'border-bad ring-2 ring-bad/60' : 'border-line'} bg-panel/70`}>
                  <Show when={machine().phase === 'confirm'}>
                    <button
                      class="w-full cursor-pointer rounded-lg bg-ok px-4 py-2.5 text-sm font-semibold text-bg hover:bg-ok/80"
                      onClick={() => { dispatch({ type: 'confirm' }); }}
                    >
                      فهمت، أظهر السؤال
                    </button>
                    <Show when={machine().failedOnce ? checkpoint() : undefined}>
                      {(cp) => <div class="rich mt-3 text-xs text-muted" innerHTML={cp().explanation} />}
                    </Show>
                  </Show>
                  <Show when={machine().phase === 'task' && checkpoint()}>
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
        <Show when={error()}>
          {(m) => (
            <div class="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-bg/90 p-5 text-center">
              <p class="text-sm font-semibold text-fg">تعذّر تشغيل اللوحة التفاعلية</p>
              <p class="max-w-90 text-xs text-muted">{m()}</p>
              <p class="text-xs text-muted">يمكنك متابعة الدرس من النص أدناه.</p>
            </div>
          )}
        </Show>
      </div>
      <Show when={props.section}>{(s) => <Controls scene={s().scene} />}</Show>
    </section>
  );
}
