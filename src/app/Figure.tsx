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
  const [open, setOpen] = createSignal(false);
  return (
    <Show when={props.scene.controls.length > 0}>
      <div
        class="absolute inset-x-3 z-[8] flex flex-col items-stretch gap-1.5"
        style={{ bottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }}
      >
        <button
          class="self-start cursor-pointer rounded-full bg-black/75 px-3 py-1 text-xs text-fg backdrop-blur-md md:hidden"
          aria-expanded={open() ? 'true' : 'false'}
          onClick={() => { setOpen((v) => !v); }}
        >
          {open() ? 'Hide controls' : 'Controls'}
        </button>
        <div
          class={`${open() ? 'grid' : 'hidden'} max-h-[32dvh] grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-x-4 gap-y-1.5 overflow-y-auto rounded-xl bg-black/75 px-3.5 py-2.5 text-[13px] text-muted backdrop-blur-md [direction:ltr] md:grid md:max-h-none`}
        >
          <For each={props.scene.controls}>
            {(c) => {
              const value = (): number => valuesFor(props.scene)[c.id] ?? c.value;
              const id = (): string => `slider-${props.scene.id}-${c.id}`;
              return (
                <label class="grid grid-cols-[auto_1fr_auto] items-center gap-2">
                  <span class="font-semibold text-fg">{c.label}</span>
                  <input
                    id={id()}
                    class="h-11 w-full accent-accent"
                    type="range"
                    min={c.min}
                    max={c.max}
                    step={c.step}
                    value={value()}
                    aria-label={c.label}
                    aria-valuetext={`${c.label}: ${value()}`}
                    onInput={(e) => { setParam(props.scene.id, c.id, e.currentTarget.valueAsNumber); }}
                  />
                  <output for={id()} class="min-w-[2.2em] text-end font-mono text-accent">{value()}</output>
                </label>
              );
            }}
          </For>
        </div>
      </div>
    </Show>
  );
}

interface FigureProps {
  readonly section: Section | undefined;
  readonly checkpointPassed: boolean;
  readonly onCheckpointPassed: () => void;
  /** One wrong answer: local attempt statistics only. */
  readonly onCheckpointAttempt: () => void;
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
  const [passedFlash, setPassedFlash] = createSignal(false);
  const [polite, setPolite] = createSignal('');
  const [assertive, setAssertive] = createSignal('');
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const [reducedMotion, setReducedMotion] = createSignal(motionQuery.matches);
  const onMotionChange = (e: MediaQueryListEvent): void => { setReducedMotion(e.matches); };
  motionQuery.addEventListener('change', onMotionChange);
  onCleanup(() => { motionQuery.removeEventListener('change', onMotionChange); });
  let hostEl: HTMLElement | undefined;
  let canvasEl: HTMLCanvasElement | undefined;
  let cardEl: HTMLElement | undefined;
  let feedbackEl: HTMLElement | undefined;
  let reviewEl: HTMLElement | undefined;
  let teardownStage: (() => void) | undefined;
  let stopAttempts: (() => void) | undefined;
  let springTimer: ReturnType<typeof setTimeout> | undefined;
  let flashTimer: ReturnType<typeof setTimeout> | undefined;

  const checkpoint = (): Checkpoint | undefined => props.section?.checkpoint;

  const animated = (): boolean => (props.section?.scene.controls.length ?? 1) === 0;

  /** The lesson wrapper that rubber-bands (see App.tsx). */
  const rubberRoot = (): HTMLElement | undefined => {
    const root = hostEl?.closest('[data-rubber-root]');
    return root instanceof HTMLElement ? root : undefined;
  };

  /** Announce through a live region; clearing first makes an identical message speak again. */
  const announce = (kind: 'polite' | 'assertive', text: string): void => {
    const set = kind === 'polite' ? setPolite : setAssertive;
    set('');
    requestAnimationFrame(() => { set(text); });
  };

  const focusSoon = (el: HTMLElement | undefined): void => {
    if (el === undefined) return;
    requestAnimationFrame(() => { el.focus({ preventScroll: true }); });
  };

  const focusCard = (): void => { focusSoon(cardEl); };
  const focusFeedback = (): void => { focusSoon(feedbackEl); };
  const focusReview = (): void => { focusSoon(reviewEl); };

  const sectionIndex = (): number | undefined => {
    const host = untrack(() => props.checkpointHost());
    const raw = host?.getAttribute('data-index') ?? '';
    const n = Number(raw);
    return Number.isInteger(n) ? n : undefined;
  };

  const focusSection = (): void => {
    const host = untrack(() => props.checkpointHost());
    const heading = host?.querySelector('h2');
    if (heading instanceof HTMLElement) focusSoon(heading);
  };

  const focusNextSection = (): void => {
    const index = sectionIndex();
    if (index === undefined) return;
    const next = document.querySelector(`[data-index="${index + 1}"] h2`);
    if (next instanceof HTMLElement) { focusSoon(next); return; }
    const quiz = document.querySelector('[data-quiz-trigger]');
    if (quiz instanceof HTMLElement) focusSoon(quiz);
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
    if (!spring || reducedMotion()) {
      root.style.transition = '';
      root.style.willChange = '';
      root.style.transform = '';
      return;
    }
    root.style.transition = 'transform 380ms cubic-bezier(.22,.9,.3,1.25)';
    root.style.transform = 'translateY(0px)';
    springTimer = setTimeout(() => { setShift(0, false); }, 420);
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
      onDrive: (shift) => { if (!reducedMotion()) setShift(shift, false); },
      onRelease: () => {
        setShift(0, true);
        // Read the machine now (never right after a write): the gesture ends long after the dispatch.
        if (current.playing) setSkipVisible(true);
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
    announce('polite', 'Nice work. Keep reading.');
    props.onCheckpointPassed();
    props.onAdvance();
    focusNextSection();
  };

  const applyEffect = (effect: FigureEffect): void => {
    switch (effect) {
      case 'lock': lockScroll(); return;
      case 'unlock': unlockScroll(); return;
      case 'hideText': markHost(true); return;
      case 'showText': markHost(false); return;
      case 'offerConfirm': requestAnimationFrame(scrollToCheckpoint); return;
      case 'focusCheckpoint': focusCard(); return;
      case 'focusFeedback': focusFeedback(); return;
      case 'focusSection': focusSection(); return;
      case 'focusReview': focusReview(); return;
      case 'announceReveal': announce('polite', 'You have seen the animation. Confirm your understanding to continue.'); return;
      case 'announceQuestion': announce('polite', 'A checkpoint question is showing. Answer it to continue.'); return;
      case 'announceFail': announce('assertive', 'That answer is wrong. Read the explanation, then replay or review the section.'); return;
      case 'announceReview': announce('polite', 'Reviewing the section. Return to the question when you are done.'); return;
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
    if (!correct) props.onCheckpointAttempt();
    dispatch({ type: 'pick', correct, index: i });
  };

  const replay = (): void => {
    dispatch({ type: 'replay' });
    stage()?.replay();
  };

  const caption = (): string => {
    const s = machine();
    if (s.phase === 'confirm') return 'You have seen the motion: confirm your understanding to continue';
    if (s.phase === 'task') return 'Answer the question to continue';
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
    if (flashTimer !== undefined) clearTimeout(flashTimer);
  });

  return (
    <section class="sticky top-[var(--topbar-h,52px)] z-[5] -mx-1 h-[40dvh] max-h-[calc(100dvh-var(--topbar-h,52px))] min-h-0 self-start md:mx-0 md:my-2 md:h-[calc(100dvh-76px)]">
      <div class="sr-only" aria-live="polite" aria-atomic="true">{polite()}</div>
      <div class="sr-only" aria-live="assertive" aria-atomic="true">{assertive()}</div>
      <div class="relative h-full overflow-hidden rounded-[14px] border border-line" ref={(el) => { hostEl = el; mountStage(); }}>
        <canvas
          class="absolute inset-0 block size-full cursor-grab touch-none"
          ref={(el) => { canvasEl = el; mountStage(); }}
          role="img"
          aria-label={props.section?.sceneAlt ?? 'Interactive figure for this chapter'}
        />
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
            ↻ Replay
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
            Skip animation
          </button>
        </Show>
        {/* The checkpoint card lives in the lesson text (Portal): confirm first, then the question. */}
        <Show when={machine().phase !== 'idle'}>
          <Show when={props.checkpointHost()}>
            {(mount) => (
              <Portal mount={mount()}>
                <div
                  data-checkpoint-slot
                  ref={(el) => { cardEl = el; }}
                  tabindex={-1}
                  role="group"
                  aria-label={machine().phase === 'review' ? 'Section review' : 'Checkpoint question'}
                  class="my-4 rounded-xl border border-line bg-panel/70 p-4"
                >
                  <Show when={machine().phase === 'confirm'}>
                    <button
                      class="w-full cursor-pointer rounded-lg bg-ok px-4 py-2.5 text-sm font-semibold text-bg hover:bg-ok/80"
                      onClick={() => { dispatch({ type: 'confirm' }); }}
                    >
                      Got it, show the question
                    </button>
                    <Show when={machine().attempts > 0 ? checkpoint() : undefined}>
                      {(cp) => (
                        <>
                          <div class="rich mt-3 text-xs text-muted" innerHTML={cp().explanation} />
                          <Show when={machine().attempts >= 2 && cp().hint}>
                            {(hint) => <div class="rich mt-2 rounded-lg border-s-[3px] border-accent bg-accent/8 px-3 py-2 text-xs" innerHTML={hint()} />}
                          </Show>
                        </>
                      )}
                    </Show>
                  </Show>
                  <Show when={machine().phase === 'task' && checkpoint()}>
                    {(cp) => (
                      <>
                        <div class="mb-2 text-[11px] font-semibold tracking-[.12em] text-accent">Check your understanding</div>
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
                  <Show when={machine().phase === 'feedback' && checkpoint()}>
                    {(cp) => (
                      <>
                        <div class="mb-2 text-[11px] font-semibold tracking-[.12em] text-accent">Check your understanding</div>
                        <p
                          ref={(el) => { feedbackEl = el; }}
                          tabindex={-1}
                          aria-describedby="checkpoint-feedback-explanation"
                          class="mb-2 text-sm font-semibold text-bad"
                        >
                          ✗ That answer is not right
                        </p>
                        <div class="rich mb-2 text-sm leading-[1.7]" innerHTML={cp().question} />
                        <div class="mb-3 flex flex-col gap-1.5">
                          <For each={cp().answers}>
                            {(a, i) => (
                              <div>
                                <button disabled class={answerClass(i() === machine().picked ? 'wrong' : 'idle')} innerHTML={a} />
                                <Show when={i() === machine().picked}><span class="sr-only">Your wrong answer</span></Show>
                              </div>
                            )}
                          </For>
                        </div>
                        <div id="checkpoint-feedback-explanation" class="rich mb-3 text-sm leading-[1.7]" innerHTML={cp().explanation} />
                        <Show when={machine().attempts >= 2 && cp().hint}>
                          {(hint) => <div class="rich mb-3 rounded-lg border-s-[3px] border-accent bg-accent/8 px-3 py-2 text-sm" innerHTML={hint()} />}
                        </Show>
                        <div class="flex flex-col gap-1.5">
                          <button class="cursor-pointer rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-bg hover:bg-accent-hover" onClick={replay}>
                            Replay
                          </button>
                          <button class="cursor-pointer rounded-lg border border-white/12 bg-white/5 px-4 py-2.5 text-sm font-medium text-fg hover:bg-white/10" onClick={() => { dispatch({ type: 'review' }); }}>
                            Review this section
                          </button>
                        </div>
                      </>
                    )}
                  </Show>
                  <Show when={machine().phase === 'review' && props.section}>
                    {(s) => (
                      <>
                        <h3 ref={(el) => { reviewEl = el; }} tabindex={-1} class="mb-2 text-sm font-semibold text-accent">
                          Review: {s().title}
                        </h3>
                        <div class="rich mb-3 max-h-[55vh] overflow-y-auto rounded-lg border border-line bg-bg/40 p-3 text-sm leading-[1.8]" innerHTML={s().body} />
                        <button class="w-full cursor-pointer rounded-lg border border-white/12 bg-white/5 px-4 py-2.5 text-sm font-medium text-fg hover:bg-white/10" onClick={() => { dispatch({ type: 'dismissReview' }); }}>
                          Back to the question
                        </button>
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
            ✓ Nice work. Keep reading
          </div>
        </Show>
        {/* progress of the current animation (always left-to-right) */}
        <div
          class="pointer-events-none absolute inset-x-0 bottom-0 z-[7] h-1 bg-white/10 [direction:ltr]"
          role="progressbar"
          aria-label="Animation progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(status().fraction * 100)}
        >
          <div class="h-full bg-accent" style={{ width: `${status().fraction * 100}%` }} />
        </div>
        <Show when={error()}>
          {(m) => (
            <div class="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-bg/90 p-5 text-center">
              <p class="text-sm font-semibold text-fg">The interactive figure could not start</p>
              <p class="max-w-90 text-xs text-muted">{m()}</p>
              <p class="text-xs text-muted">You can keep reading the lesson text below.</p>
            </div>
          )}
        </Show>
      </div>
      <Show when={props.section}>{(s) => <Controls scene={s().scene} />}</Show>
    </section>
  );
}
