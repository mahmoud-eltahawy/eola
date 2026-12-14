import { createEffect, createSignal, For, onCleanup, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { StageStatus } from '~/engine/clock';
import { Stage } from '~/engine/stage';
import type { ParamValues, Scene } from '~/engine/types';
import type { Checkpoint, QuestionCheckpoint, Section, TaskCheckpoint } from '~/content/types';
import { setScrollLocked, watchScrollAttempts } from './scrollLock';
import { setParam, valuesFor } from './state';
import { answerClass, statusLabel, type AnswerState } from './ui';

function Controls(props: { readonly scene: Scene; readonly onChange: (params: ParamValues) => void }): JSX.Element {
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
                  onInput={(e) => {
                    const v = e.currentTarget.valueAsNumber;
                    // Read before writing: signal writes inside this event only land at batch end.
                    const next = { ...valuesFor(props.scene), [c.id]: v };
                    setParam(props.scene.id, c.id, v);
                    props.onChange(next);
                  }}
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
}

/** Sticky figure: Solid owns the markup, the `Stage` (three.js) owns the pixels. */
export function Figure(props: FigureProps): JSX.Element {
  const [stage, setStage] = createSignal<Stage | undefined>(undefined);
  const [error, setError] = createSignal<string | undefined>(undefined);
  const [status, setStatus] = createSignal<StageStatus>({ phase: 'finished', fraction: 1 });
  const [skipVisible, setSkipVisible] = createSignal(false);
  const [revealed, setRevealed] = createSignal(false);
  const [wrongPick, setWrongPick] = createSignal<number | undefined>(undefined);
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
  let revealedNow = false;
  let passedNow = false;
  let springTimer: ReturnType<typeof setTimeout> | undefined;
  let nudgeTimer: ReturnType<typeof setTimeout> | undefined;
  let flashTimer: ReturnType<typeof setTimeout> | undefined;

  const checkpoint = (): Checkpoint | undefined => props.section?.checkpoint;
  const questionCheckpoint = (): QuestionCheckpoint | undefined => {
    const cp = checkpoint();
    return cp?.kind === 'question' ? cp : undefined;
  };
  const taskCheckpoint = (): TaskCheckpoint | undefined => {
    const cp = checkpoint();
    return cp?.kind === 'task' ? cp : undefined;
  };
  /** Checkpoint shown and not passed yet (render-time view of the state). */
  const pending = (): boolean => checkpoint() !== undefined && !props.checkpointPassed && revealed();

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

  /** Apply the lock for the current reasons (animation playing, or a checkpoint pending). */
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
          else if (revealedNow && !passedNow) nudgePanel();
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

  const wantLock = (): boolean => playing || (checkpoint() !== undefined && !passedNow && revealedNow);
  const syncLock = (): void => { applyLock(wantLock()); };

  const pass = (): void => {
    passedNow = true;
    revealedNow = false;
    setRevealed(false);
    setWrongPick(undefined);
    setPassedFlash(true);
    if (flashTimer !== undefined) clearTimeout(flashTimer);
    flashTimer = setTimeout(() => { setPassedFlash(false); }, 1400);
    props.onCheckpointPassed();
    syncLock();
  };

  /** Task checkpoints pass themselves when the sliders satisfy the scene's goal. */
  const checkTask = (params: ParamValues): void => {
    const section = props.section;
    if (section === undefined || taskCheckpoint() === undefined || passedNow) return;
    if (section.scene.task?.goal(params) === true) pass();
  };

  const revealCheckpoint = (): void => {
    if (checkpoint() === undefined || passedNow) return;
    revealedNow = true;
    setRevealed(true);
    const section = props.section;
    if (taskCheckpoint() !== undefined && section !== undefined) checkTask(valuesFor(section.scene));
  };

  const choose = (i: number): void => {
    const cp = questionCheckpoint();
    if (cp === undefined || passedNow) return;
    if (i === cp.correct) pass();
    else setWrongPick(i);
  };

  const answerState = (i: number): AnswerState => {
    const cp = questionCheckpoint();
    if (cp === undefined) return 'idle';
    if (props.checkpointPassed && i === cp.correct) return 'correct';
    return wrongPick() === i ? 'wrong' : 'idle';
  };

  const caption = (): string => {
    if (pending()) return taskCheckpoint() !== undefined ? 'أنجز المهمة في الشكل للمتابعة' : 'أجب على السؤال للمتابعة';
    return statusLabel(status());
  };

  // The Stage pushes its status (every frame while playing): react to the edges right here.
  const onStatus = (next: StageStatus): void => {
    playing = next.phase === 'playing';
    setStatus(next);
    if (next.phase === 'finished') revealCheckpoint();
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
      revealedNow = false;
      passedNow = props.checkpointPassed;
      setRevealed(false);
      setWrongPick(undefined);
      setSkipVisible(false);
      setPassedFlash(false);
      setNudge(false);
      if (s !== undefined && section !== undefined) s.setScene(section.scene);
      // A repeated scene id does not re-emit status: reveal for anything not currently playing.
      if (!playing) revealCheckpoint();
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
            }}
          >
            تخطَّ الحركة
          </button>
        </Show>
        {/* Checkpoint: the gate between the animation and the next section. */}
        <Show when={pending()}>
          <div
            class={`absolute inset-x-3 bottom-5 z-10 max-h-[72%] overflow-y-auto rounded-xl border bg-bg/95 p-3 shadow-[0_12px_40px_rgba(0,0,0,.5)] backdrop-blur-md ${nudge() ? 'border-bad ring-2 ring-bad/60' : 'border-line'}`}
            onWheel={(e) => { e.stopPropagation(); }}
            onTouchStart={(e) => { e.stopPropagation(); }}
          >
            <Show when={questionCheckpoint()}>
              {(q) => (
                <>
                  <div class="rich mb-2 text-sm leading-[1.7]" innerHTML={q().question} />
                  <div class="flex flex-col gap-1.5">
                    <For each={q().answers}>
                      {(a, i) => (
                        <button
                          class={answerClass(answerState(i()))}
                          disabled={wrongPick() === i()}
                          onClick={() => { choose(i()); }}
                          innerHTML={a}
                        />
                      )}
                    </For>
                  </div>
                  <Show when={wrongPick() !== undefined}>
                    <div class="rich mt-2 rounded-lg border-s-[3px] border-accent bg-accent/8 px-3 py-2 text-xs" innerHTML={q().explanation} />
                  </Show>
                </>
              )}
            </Show>
            <Show when={taskCheckpoint()}>{(t) => <div class="rich text-sm" innerHTML={t().prompt} />}</Show>
          </div>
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
      <Show when={props.section}>{(s) => <Controls scene={s().scene} onChange={checkTask} />}</Show>
    </section>
  );
}
