import { createMemo, createSignal, Loading, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { loadChapter } from '~/content/curriculum';
import type { Chapter } from '~/content/types';
import { chapterIdFromSearch } from '~/core/chapterId';
import { Figure } from './Figure';
import { Lesson } from './Lesson';
import { QuizModal } from './QuizModal';
import { TopBar } from './TopBar';

function ChapterView(props: { readonly chapter: Chapter }): JSX.Element {
  const [active, setActive] = createSignal(0);
  const [quizOpen, setQuizOpen] = createSignal(false);
  const scene = createMemo(() => props.chapter.sections[active()]?.scene);
  return (
    <>
      <main class="mx-auto block max-w-[1360px] px-4 md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-10 md:px-6">
        <Figure scene={scene()} />
        <Lesson
          chapter={props.chapter}
          active={active()}
          onActive={(i) => { setActive(i); }}
          onQuiz={() => { setQuizOpen(true); }}
        />
      </main>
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
