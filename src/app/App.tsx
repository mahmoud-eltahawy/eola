import { createMemo, createSignal, Errored, lazy, Loading, onSettled, Show, untrack } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { courseById } from '~/content/courses';
import { courseOfChapter, firstReadyChapterOf, lastChapterOf, loadChapter } from '~/content/curriculum';
import type { Chapter } from '~/content/types';
import { chapterIdFromSearch } from '~/core/chapterId';
import { tryAsync } from '~/core/result';
import { Lesson, type LessonRecommendation } from './Lesson';
import { Overview } from './Overview';
import { QuizModal } from './QuizModal';
import { activeSection, courseComplete, isPassed, markPassed, recordAttempt, rememberQuiz, rememberSection } from './state';
import { TopBar } from './TopBar';
import { BTN_BASE, BTN_GHOST } from './ui';

/**
 * three.js lives behind this boundary: the first paint is the app shell and the lesson text only.
 * `tryAsync` gives the chunk failure the same Result shape as chapter loads; Solid's lazy clears
 * its cache on rejection, so the boundary's retry really re-attempts the import.
 */
const loadFigure = async (): Promise<{ readonly Figure: typeof import('./Figure')['Figure'] }> => {
  const loaded = await tryAsync(() => import('./Figure'));
  if (!loaded.ok) return Promise.reject(new Error(loaded.error));
  return loaded.value;
};
const Figure = lazy(loadFigure, { export: 'Figure' });

/** Height/position shared by the figure, its skeleton and its failure notice. */
const FIGURE_SHELL = 'sticky top-[var(--topbar-h,52px)] z-[5] -mx-1 h-[40dvh] max-h-[calc(100dvh-var(--topbar-h,52px))] min-h-0 self-start md:mx-0 md:my-2 md:h-[calc(100dvh-76px)]';

/** Placeholder with the figure's exact dimensions, so the text does not jump when the chunk lands. */
function FigureSkeleton(): JSX.Element {
  return (
    <section class={FIGURE_SHELL}>
      <div class="flex h-full items-center justify-center rounded-[14px] border border-line text-sm text-muted">Preparing the figure…</div>
    </section>
  );
}

/** The figure chunk failed: say so, offer a retry, and keep the lesson text readable. */
function FigureFallback(props: { readonly error: string; readonly onRetry: () => void }): JSX.Element {
  return (
    <section class={FIGURE_SHELL}>
      <div class="flex h-full flex-col items-center justify-center gap-3 rounded-[14px] border border-line p-4 text-center">
        <p class="text-sm font-semibold text-fg">The interactive figure could not load</p>
        <p class="max-w-100 text-xs text-muted">{props.error}</p>
        <button class={`${BTN_BASE} ${BTN_GHOST}`} onClick={() => { props.onRetry(); }}>Retry</button>
        <p class="text-xs text-muted">You can keep reading the lesson text below.</p>
      </div>
    </section>
  );
}

function ChapterView(props: { readonly chapter: Chapter }): JSX.Element {
  // Initial value only: later changes come from the intersection observer, so this read is untracked.
  const [active, setActive] = createSignal(untrack(() => activeSection(props.chapter.id)));
  const [quizOpen, setQuizOpen] = createSignal(false);
  const section = createMemo(() => props.chapter.sections[active()]);
  const key = (i: number): string => `${props.chapter.id}:${i}`;

  // On the last chapter of a course, offer its next course (if it has one).
  const recommendation = (): LessonRecommendation | undefined => {
    const course = courseOfChapter(props.chapter.id);
    if (course === undefined || lastChapterOf(course.id)?.id !== props.chapter.id) return undefined;
    const complete = courseComplete(course.id);
    const next = (course.recommendations ?? []).find((r) => r.trigger === 'last-chapter' || complete);
    if (next === undefined) return undefined;
    const target = courseById(next.course);
    if (target === undefined) return undefined;
    const first = firstReadyChapterOf(target.id);
    if (first === undefined) return undefined;
    return {
      title: target.title,
      note: next.note ?? target.blurb,
      href: `?chapter=${first.id}`,
      overviewHref: `?overview=1#course-${target.id}`,
    };
  };
  const passed = (i: number): boolean => isPassed(key(i));
  // Section DOM elements (filled by Lesson refs): the figure portals its checkpoint card into the active one.
  const sectionEls: (HTMLElement | undefined)[] = [];

  // After a checkpoint passes, land the next section in the reading band (just below the sticky figure).
  const advance = (): void => {
    const next = document.querySelector(`[data-index="${active() + 1}"]`);
    if (!(next instanceof HTMLElement)) return;
    const top = next.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.45;
    window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
  };

  // Resume where the reader left off (the section index is persisted; the gate itself restarts).
  onSettled(() => {
    const saved = active();
    if (saved <= 0) return;
    requestAnimationFrame(() => {
      const el = sectionEls[saved];
      if (el === undefined) return;
      const top = el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.45;
      window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
    });
  });

  return (
    <>
      <main data-rubber-root class="mx-auto block max-w-340 px-4 md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-10 md:px-6">
        <Errored fallback={(error, reset) => <FigureFallback error={messageOf(error())} onRetry={reset} />}>
          <Loading fallback={<FigureSkeleton />}>
            <Figure
              section={section()}
              checkpointPassed={passed(active())}
              onCheckpointPassed={() => { markPassed(key(active())); }}
              onCheckpointAttempt={() => { recordAttempt(key(active())); }}
              onAdvance={advance}
              checkpointHost={() => sectionEls[active()]}
            />
          </Loading>
        </Errored>
        <Lesson
          chapter={props.chapter}
          active={active()}
          passed={passed}
          onActive={(i) => { setActive(i); rememberSection(props.chapter.id, i); }}
          onQuiz={() => { setQuizOpen(true); }}
          recommendation={recommendation()}
          onSectionEl={(i, el) => { sectionEls[i] = el; }}
        />
      </main>
      {/* Glyph definitions the chapter's math <use> elements refer to. */}
      <div class="pointer-events-none absolute h-0 w-0 overflow-hidden" aria-hidden="true" innerHTML={props.chapter.mathFontCache} />
      <Show when={quizOpen()}>
        <QuizModal
          quiz={props.chapter.quiz}
          onFinished={(s) => { rememberQuiz(props.chapter.id, { correct: s.correct, total: s.total }); }}
          onClose={() => { setQuizOpen(false); }}
        />
      </Show>
    </>
  );
}

const Message = (props: { readonly text: string }): JSX.Element => <p class="py-[8vh] text-center text-muted">{props.text}</p>;

/** A caught render/load error as text (errors are unknown at every boundary). */
const messageOf = (e: unknown): string => (e instanceof Error ? e.message : String(e));

/** A failed load with a way forward (chunk retry / boundary reset). */
const Failure = (props: { readonly message: string; readonly onRetry: () => void }): JSX.Element => (
  <div class="flex flex-col items-center gap-4 py-[8vh] text-center">
    <p class="max-w-120 text-muted">{props.message}</p>
    <button class={`${BTN_BASE} ${BTN_GHOST}`} onClick={() => { props.onRetry(); }}>Retry</button>
  </div>
);

export function App(): JSX.Element {
  const id = chapterIdFromSearch(window.location.search);
  const overview = new URLSearchParams(window.location.search).get('overview') === '1';
  const [attempt, setAttempt] = createSignal(0);
  // Async memo: <Loading> shows the fallback until the chapter chunk has arrived.
  // Reading the attempt counter makes a failed chunk load retryable.
  const loaded = createMemo(() => {
    attempt();
    return id.ok ? loadChapter(id.value) : Promise.resolve(id);
  });

  if (overview) return <><TopBar current={undefined} showChapters={false} /><Overview /></>;

  return (
    <>
      <TopBar current={id.ok ? id.value : undefined} showChapters />
      <Loading fallback={<Message text="Loading…" />}>
        {(() => {
          const r = loaded();
          if (!r.ok) return <Failure message={r.error} onRetry={() => { setAttempt((n) => n + 1); }} />;
          return (
            <Errored fallback={(error, reset) => <Failure message={messageOf(error())} onRetry={reset} />}>
              <ChapterView chapter={r.value} />
            </Errored>
          );
        })()}
      </Loading>
    </>
  );
}
