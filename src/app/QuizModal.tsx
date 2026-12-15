import { createEffect, createMemo, createSignal, For, onCleanup, Show, untrack } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { Quiz } from '~/content/types';
import { choicesOf, correctIndexOf, initialState, next, pick, prev, review, score, type QuizState, type Score } from './quizLogic';
import { answerClass, answerIcon, answerKeyClass, answerStateLabel, BTN_BASE, BTN_GHOST, BTN_SOLID, type AnswerState } from './ui';

interface QuizModalProps {
  readonly quiz: Quiz;
  /** Called once per attempt when the results screen appears (best score is persisted by the app). */
  readonly onFinished: (score: Score) => void;
  readonly onClose: () => void;
}

export function QuizModal(props: QuizModalProps): JSX.Element {
  const total = (): number => props.quiz.questions.length;
  // One-time read on purpose: a modal instance is created per open and its quiz never changes.
  const [s, setS] = createSignal<QuizState>(initialState(untrack(total)));
  const question = createMemo(() => props.quiz.questions[s().current]);
  const picked = (): number | undefined => s().picks[s().current];
  const tally = createMemo(() => score(s(), props.quiz));
  const answered = (): number => s().picks.filter((p) => p !== undefined).length;

  // Report each attempt exactly once, when it reaches the results screen.
  let reported = false;
  createEffect(
    () => s().phase,
    (phase) => {
      if (phase !== 'results' || reported) return;
      reported = true;
      props.onFinished(tally());
    },
  );

  // ---- dialog semantics: initial focus, focus trap, background inert, focus restore --------------
  let dialogEl: HTMLElement | undefined;
  let previouslyFocused: HTMLElement | undefined;

  const focusable = (): readonly HTMLElement[] => {
    if (dialogEl === undefined) return [];
    const nodes = dialogEl.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    return [...nodes];
  };

  // Capture the trigger before making its subtree inert, which would move focus to <body>.
  if (document.activeElement instanceof HTMLElement) previouslyFocused = document.activeElement;
  for (const el of document.querySelectorAll('header, main')) {
    if (el instanceof HTMLElement) el.setAttribute('inert', '');
  }
  queueMicrotask(() => { dialogEl?.focus(); });

  // Keyboard: Esc closes, Tab stays inside, 1-9 answer, Enter / arrows move on.
  const onKey = (e: KeyboardEvent): void => {
    if (e.key === 'Escape') { e.preventDefault(); props.onClose(); return; }
    if (e.key === 'Tab') {
      const items = focusable();
      const first = items[0];
      const last = items[items.length - 1];
      if (first === undefined || last === undefined) return;
      const active = document.activeElement;
      if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); return; }
      if (e.shiftKey && (active === first || active === dialogEl)) { e.preventDefault(); last.focus(); return; }
      return;
    }
    if (e.target instanceof HTMLElement && e.target.closest('input, textarea, [contenteditable="true"]') !== null) return;
    const n = Number.parseInt(e.key, 10);
    if (n >= 1 && n <= 9) { e.preventDefault(); setS((st) => pick(st, n - 1)); return; }
    if (e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); setS((st) => next(st)); return; }
    if (e.key === 'ArrowLeft') { e.preventDefault(); setS((st) => prev(st)); }
  };
  document.addEventListener('keydown', onKey);
  onCleanup(() => {
    document.removeEventListener('keydown', onKey);
    for (const el of document.querySelectorAll('header, main')) {
      if (el instanceof HTMLElement) el.removeAttribute('inert');
    }
    previouslyFocused?.focus();
  });

  const stateOf = (i: number, correctIdx: number): AnswerState => {
    const p = picked();
    if (p === undefined) return 'idle';
    if (i === correctIdx) return 'correct';
    return p === i ? 'wrong' : 'idle';
  };

  return (
    <div
      class="fixed inset-0 z-100 flex items-center justify-center bg-[#05080c]/90 p-3 backdrop-blur-sm md:p-6"
      onClick={(e) => { if (e.target === e.currentTarget) props.onClose(); }}
    >
      <div
        ref={(el) => { dialogEl = el; }}
        tabindex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quiz-title"
        class="flex max-h-[calc(100dvh-24px)] w-full max-w-165 flex-col overflow-hidden rounded-2xl border border-line bg-panel shadow-[0_24px_72px_rgba(0,0,0,.65)] md:max-h-[calc(100dvh-48px)]"
      >
        <div class="flex shrink-0 items-center justify-between gap-3 border-b border-line px-4 py-3 md:px-5 md:py-3.5">
          <div id="quiz-title" class="text-[13.5px] font-medium text-muted">
            {s().phase === 'results' ? 'Results' : `Question ${s().current + 1} / ${total()}`}
          </div>
          <div class="rounded-xl bg-white/5 px-3 py-1 font-mono text-[12.5px] whitespace-nowrap text-muted">
            <span class="font-semibold text-ok">✓ {tally().correct}</span><span class="text-fg"> / {answered()}</span>
          </div>
          <button
            class="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/8 text-xl leading-none text-fg hover:bg-white/20"
            aria-label="Close"
            onClick={() => { props.onClose(); }}
          >
            ×
          </button>
        </div>

        <Show
          when={s().phase === 'asking'}
          fallback={
            <div class="flex min-h-0 flex-1 flex-col items-center justify-center px-6 py-12 text-center">
              <div class="mb-1.5 flex items-baseline gap-2.5 [direction:ltr]">
                <span class={`font-mono text-[clamp(56px,9vw,80px)] leading-none font-bold tracking-tight ${tally().passed ? 'text-ok' : 'text-bad'}`}>
                  {tally().correct}
                </span>
                <span class="font-mono text-[clamp(22px,3.5vw,32px)] font-semibold text-muted">/ {tally().total}</span>
              </div>
              <div class="mb-7 font-mono text-base tracking-wide text-muted">{tally().percent}%</div>
              <div class="mb-8 max-w-105 text-[16.5px] leading-[1.85] text-[#c9d3df]">
                {tally().percent === 100 ? 'Perfect: every question is correct.'
                  : tally().passed ? 'Nicely done: this chapter is sticking.' : 'No problem. Review the chapter, then try again.'}
              </div>
              <div class="flex w-full flex-col gap-2.5 md:w-auto md:flex-row md:flex-wrap md:justify-center">
                <Show when={tally().correct < tally().total}>
                  <button class={`${BTN_BASE} ${BTN_GHOST}`} onClick={() => { setS((st) => review(st, props.quiz)); }}>Review mistakes</button>
                </Show>
                <button class={`${BTN_BASE} ${BTN_GHOST}`} onClick={() => { reported = false; setS(initialState(total())); }}>Try again</button>
                <button class={`${BTN_BASE} ${BTN_SOLID}`} onClick={() => { props.onClose(); }}>Back to the lesson</button>
              </div>
            </div>
          }
        >
          <Show when={question()}>
            {(q) => (
              <>
                <div class="min-h-0 flex-1 overflow-y-auto px-4 py-4.5 md:px-6 md:py-6.5">
                  <div class="rich mb-5 text-[clamp(16px,2vw,18px)] leading-[1.75] font-medium" innerHTML={q().question} />
                  <div class="flex flex-col gap-2.5">
                    <For each={choicesOf(q())}>
                      {(text, i) => (
                        <button
                          class={answerClass(stateOf(i(), correctIndexOf(q())))}
                          disabled={picked() !== undefined}
                          onClick={() => { setS((st) => pick(st, i())); }}
                        >
                          <span class="grid min-w-0 flex-1 grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
                            <span class={answerKeyClass(stateOf(i(), correctIndexOf(q())))}>{String.fromCharCode(65 + i())}</span>
                            <span class="rich min-w-0 text-start leading-[1.7]" innerHTML={text} />
                            <span aria-hidden="true" class="w-5 shrink-0 text-center text-lg leading-none font-bold">{answerIcon(stateOf(i(), correctIndexOf(q())))}</span>
                          </span>
                          <span class="sr-only">{answerStateLabel(stateOf(i(), correctIndexOf(q())))}</span>
                        </button>
                      )}
                    </For>
                  </div>
                  <Show when={picked() !== undefined}>
                    <div
                      class="rich mt-5 rounded-lg border-s-[3px] border-accent bg-accent/8 px-4.5 py-3.5 text-sm leading-[1.85] text-[#c9d3df]"
                      aria-live="polite"
                      innerHTML={q().explanation}
                    />
                  </Show>
                </div>
                <div class="flex shrink-0 justify-between gap-3 border-t border-line px-4 py-3 md:px-5 md:py-3.5">
                  <button class={`${BTN_BASE} ${BTN_GHOST}`} disabled={s().current === 0} onClick={() => { setS((st) => prev(st)); }}>Previous</button>
                  <button
                    class={`${BTN_BASE} ${picked() === undefined ? BTN_GHOST : BTN_SOLID}`}
                    disabled={picked() === undefined}
                    onClick={() => { setS((st) => next(st)); }}
                  >
                    {s().current === total() - 1 ? 'Show results' : 'Next'}
                  </button>
                </div>
              </>
            )}
          </Show>
        </Show>
      </div>
    </div>
  );
}
