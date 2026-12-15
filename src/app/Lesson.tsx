import { For, onCleanup, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { CURRICULUM } from '~/content/curriculum';
import type { Chapter } from '~/content/types';
import { termHtml } from '~/core/markup';
import { isScrollLocked } from './scrollLock';
import { BTN_BASE, BTN_GHOST, BTN_SOLID } from './ui';

const SECTION = 'min-h-[48vh] border-s-2 py-[4vh] ps-4 -ms-4 md:min-h-[62vh] md:py-[6vh]';

interface LessonProps {
  readonly chapter: Chapter;
  readonly active: number;
  readonly passed: (index: number) => boolean;
  readonly onActive: (index: number) => void;
  readonly onQuiz: () => void;
  /** Hand the section's DOM element out so the figure can portal a checkpoint card into it. */
  readonly onSectionEl: (index: number, el: HTMLElement) => void;
}

export function Lesson(props: LessonProps): JSX.Element {
  // Never jump over a section whose checkpoint has not passed: the gate stays hard even if a
  // layout shift (a checkpoint card scrolling into view) moves a later section into the band.
  const canActivate = (target: number): boolean => {
    if (target <= props.active) return true;
    for (let j = props.active; j < target; j += 1) if (!props.passed(j)) return false;
    return true;
  };

  // The section crossing the middle of the viewport drives the figure.
  const io = new IntersectionObserver(
    (entries) => {
      // While scrolling is locked, layout shifts (checkpoint cards appearing) must not switch sections.
      if (isScrollLocked()) return;
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const i = Number(e.target.getAttribute('data-index'));
        if (Number.isInteger(i) && canActivate(i)) props.onActive(i);
      }
    },
    { rootMargin: '-45% 0px -45% 0px' },
  );
  onCleanup(() => { io.disconnect(); });

  const nextEntry = (): { readonly id: string } | undefined => {
    const i = CURRICULUM.findIndex((c) => c.id === props.chapter.id);
    const n = CURRICULUM[i + 1];
    return n?.ready === true ? n : undefined;
  };

  return (
    <article class="pb-[30vh] text-fluid-base text-[#c9d3df]">
      <header class="pt-[8vh] pb-[4vh]">
        <Show when={props.chapter.quote}>
          {(q) => (
            <figure class="mb-7 text-center">
              <blockquote class="font-serif text-[15px] leading-[1.9] text-muted italic" innerHTML={q().text} />
              <figcaption class="mt-1.5 text-xs tracking-wide text-muted">— {q().attribution}</figcaption>
            </figure>
          )}
        </Show>
        <div class="mb-2.5 text-[13px] tracking-[.14em] text-accent">{props.chapter.chapter}</div>
        <h1 class="mb-3.5 text-fluid-h1 font-semibold text-white">{props.chapter.title}</h1>
        <div class="rich" innerHTML={props.chapter.summary} />
      </header>

      <For each={props.chapter.sections}>
        {(s, i) => (
          <section
            data-index={i()}
            data-active={props.active === i() ? 'true' : 'false'}
            class={`${SECTION} ${props.active === i() ? 'border-accent' : 'border-transparent'}`}
            ref={(el) => { io.observe(el); props.onSectionEl(i(), el); }}
          >
            <h2 tabindex={-1} class={`mb-3 text-fluid-h2 font-semibold ${props.active === i() ? 'text-white' : 'text-muted'}`}>
              {s.title}
              <Show when={props.passed(i())}><span class="ms-2 text-ok">✓</span></Show>
            </h2>
            <div class="rich" innerHTML={s.body} />
          </section>
        )}
      </For>

      <Show when={props.chapter.glossary.length > 0}>
        <details class="mt-[4vh] rounded-xl border border-line bg-white/3 px-5 py-3.5" open>
          <summary class="cursor-pointer font-semibold text-accent">Chapter glossary</summary>
          <dl>
            <For each={props.chapter.glossary}>
              {(g) => (<><dt class="mt-2.5 font-semibold text-white" innerHTML={termHtml(g[0])} /><dd class="rich m-0 text-[15px]" innerHTML={g[1]} /></>)}
            </For>
          </dl>
        </details>
      </Show>

      <footer class="flex flex-wrap gap-3 py-[6vh]">
        <button data-quiz-trigger class={`${BTN_BASE} ${BTN_SOLID}`} onClick={() => { props.onQuiz(); }}>Test your understanding</button>
        <Show when={nextEntry()}>{(n) => <a class={`${BTN_BASE} ${BTN_GHOST}`} href={`?chapter=${n().id}`}>Next chapter →</a>}</Show>
        <a class={`${BTN_BASE} ${BTN_GHOST}`} href="?overview=1">All chapters</a>
      </footer>
    </article>
  );
}
