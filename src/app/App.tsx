import { createMemo, createSignal, Loading, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { loadChapter } from '~/content/curriculum';
import type { Chapter } from '~/content/types';
import { chapterIdFromSearch } from '~/core/chapterId';
import { Figure } from './Figure';
import { Lesson } from './Lesson';
import { QuizModal } from './QuizModal';
import { isPassed, markPassed } from './state';
import { TopBar } from './TopBar';

function ChapterView(props: { readonly chapter: Chapter }): JSX.Element {
  const [active, setActive] = createSignal(0);
  const [quizOpen, setQuizOpen] = createSignal(false);
  const section = createMemo(() => props.chapter.sections[active()]);
  const key = (i: number): string => `${props.chapter.id}:${i}`;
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

  return (
    <>
      <main data-rubber-root class="mx-auto block max-w-340 px-4 md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-10 md:px-6">
        <Figure
          section={section()}
          checkpointPassed={passed(active())}
          onCheckpointPassed={() => { markPassed(key(active())); }}
          onAdvance={advance}
          checkpointHost={() => sectionEls[active()]}
        />
        <Lesson
          chapter={props.chapter}
          active={active()}
          passed={passed}
          onActive={(i) => { setActive(i); }}
          onQuiz={() => { setQuizOpen(true); }}
          onSectionEl={(i, el) => { sectionEls[i] = el; }}
        />
      </main>
      {/* Glyph definitions the chapter's math <use> elements refer to. */}
      <div class="pointer-events-none absolute h-0 w-0 overflow-hidden" aria-hidden="true" innerHTML={props.chapter.mathFontCache} />
      <Show when={quizOpen()}>
        <QuizModal quiz={props.chapter.quiz} onClose={() => { setQuizOpen(false); }} />
      </Show>
    </>
  );
}

const Message = (props: { readonly text: string }): JSX.Element => <p class="py-[8vh] text-center text-muted">{props.text}</p>;

export function App(): JSX.Element {
  const id = chapterIdFromSearch(window.location.search);
  // Async memo: <Loading> shows the fallback until the chapter chunk has arrived.
  const loaded = createMemo(() => (id.ok ? loadChapter(id.value) : Promise.resolve(id)));

  return (
    <>
      <TopBar current={id.ok ? id.value : undefined} />
      <Loading fallback={<Message text="جارٍ التحميل…" />}>
        {(() => {
          const r = loaded();
          return r.ok ? <ChapterView chapter={r.value} /> : <Message text={r.error} />;
        })()}
      </Loading>
    </>
  );
}
