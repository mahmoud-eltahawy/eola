import { createSignal, For, onCleanup, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { ChapterId } from '~/core/chapterId';
import { courseById } from '~/content/courses';
import { CURRICULUM } from '~/content/curriculum';
import { chapterComplete, overallProgress, resetAll } from './state';

const PILL = 'rounded-full px-3 py-1 text-[13px] whitespace-nowrap no-underline';
const NAV_PILL = 'flex size-9 shrink-0 items-center justify-center rounded-full bg-white/5 text-[15px] leading-none text-muted no-underline hover:text-fg';

export function TopBar(props: { readonly current: ChapterId | undefined; readonly showChapters: boolean }): JSX.Element {
  // Reset is two-step: the first click arms it, so progress is never wiped by one stray click.
  const [armed, setArmed] = createSignal(false);
  const index = (): number => CURRICULUM.findIndex((c) => c.id === props.current);
  const previous = (): (typeof CURRICULUM)[number] | undefined => {
    const i = index();
    return i > 0 ? CURRICULUM[i - 1] : undefined;
  };
  const following = (): (typeof CURRICULUM)[number] | undefined => {
    const i = index();
    return i >= 0 && i < CURRICULUM.length - 1 ? CURRICULUM[i + 1] : undefined;
  };
  const progress = (): { readonly done: number; readonly total: number; readonly percent: number } =>
    overallProgress(CURRICULUM.filter((c) => c.ready));

  // The figure sticks right below the bar, so its height is published as a CSS variable.
  let headerRo: ResizeObserver | undefined;
  const measureHeader = (el: HTMLElement): void => {
    headerRo?.disconnect();
    headerRo = new ResizeObserver(() => {
      document.documentElement.style.setProperty('--topbar-h', `${el.getBoundingClientRect().height}px`);
    });
    headerRo.observe(el);
  };
  onCleanup(() => {
    headerRo?.disconnect();
    document.documentElement.style.removeProperty('--topbar-h');
  });

  // Bring the current episode into view once the strip is laid out.
  if (props.showChapters) {
    requestAnimationFrame(() => {
      document.querySelector('.episodes a.bg-accent')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    });
  }

  /** Vertical wheel scrolls the episode strip horizontally (RTL flips the visual direction). */
  const onWheel = (e: WheelEvent & { readonly currentTarget: HTMLElement }): void => {
    const el = e.currentTarget;
    if (el.scrollWidth <= el.clientWidth) return;
    e.preventDefault();
    const rtl = getComputedStyle(el).direction === 'rtl';
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    el.scrollBy({ left: (rtl ? -1 : 1) * delta, behavior: 'auto' });
  };

  return (
    <header
      ref={measureHeader}
      class="sticky top-0 z-30 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line bg-bg/90 pb-2.5 backdrop-blur-md"
      style={{
        'padding-top': 'calc(0.625rem + env(safe-area-inset-top))',
        'padding-right': 'max(1.25rem, env(safe-area-inset-right))',
        'padding-left': 'max(1.25rem, env(safe-area-inset-left))',
      }}
    >
      <a class="order-1 font-bold whitespace-nowrap text-accent no-underline" href="?overview=1">Linear Algebra<span class="hidden sm:inline">, Built Up</span></a>
      <Show when={props.showChapters}>
      <nav class="episodes order-3 flex min-w-0 basis-full gap-1.5 overflow-x-auto [scrollbar-width:thin] md:order-2 md:basis-auto md:flex-1" onWheel={onWheel}>
        <For each={CURRICULUM}>
          {(c, i) => (
            <>
              <Show when={i() > 0 && CURRICULUM[i() - 1]?.course !== c.course}>
                <span class="flex items-center px-1 text-[10px] font-semibold tracking-[.14em] text-muted uppercase" aria-hidden="true">
                  {courseById(c.course)?.short ?? c.course}
                </span>
              </Show>
              <Show
                when={c.ready}
                fallback={<span class={`${PILL} bg-white/4 text-muted`} title="Coming soon">{i() + 1}. {c.title}</span>}
              >
                <a
                  href={`?chapter=${c.id}`}
                  aria-current={c.id === props.current ? 'page' : undefined}
                  class={`${PILL} ${c.id === props.current ? 'bg-accent font-semibold text-bg' : 'bg-white/5 text-muted hover:text-fg'}`}
                >
                  <Show when={chapterComplete(c.id, c.sections)}><span class="me-1 text-ok">✓</span></Show>
                  {i() + 1}. {c.title}
                </a>
              </Show>
            </>
          )}
        </For>
      </nav>
      </Show>
      <div class="order-2 ms-auto flex shrink-0 flex-wrap items-center justify-end gap-1.5">
        <Show when={props.showChapters}>
          <Show when={previous()}>
            {(c) => (
              <a class={NAV_PILL} href={`?chapter=${c().id}`} aria-label={`Previous chapter: ${c().title}`} title={`Previous chapter: ${c().title}`}>←</a>
            )}
          </Show>
          <Show when={following()}>
            {(c) => (
              <a class={NAV_PILL} href={`?chapter=${c().id}`} aria-label={`Next chapter: ${c().title}`} title={`Next chapter: ${c().title}`}>→</a>
            )}
          </Show>
        </Show>
        <span class="rounded-full bg-white/5 px-2.5 py-1 font-mono text-[12px] whitespace-nowrap text-muted" title={`${progress().done} of ${progress().total} sections`}>
          <span class="sr-only">Completed {progress().done} of {progress().total} sections: </span>{progress().percent}%
        </span>
        <Show
          when={armed()}
          fallback={
            <button
              class="cursor-pointer rounded-full bg-white/5 px-2.5 py-1 text-[13px] whitespace-nowrap text-muted hover:text-fg sm:px-3"
              aria-label="Reset saved progress"
              title="Reset saved progress"
              onClick={() => { setArmed(true); }}
            >
              <span aria-hidden="true">↺</span><span class="hidden sm:inline"> Reset</span>
            </button>
          }
        >
          <button
            class="cursor-pointer rounded-full bg-bad px-3 py-1 text-[13px] font-semibold whitespace-nowrap text-bg hover:bg-bad-hover"
            onClick={() => { resetAll(); setArmed(false); }}
          >
            Erase
          </button>
          <button
            class="cursor-pointer rounded-full bg-white/5 px-3 py-1 text-[13px] whitespace-nowrap text-muted hover:text-fg"
            onClick={() => { setArmed(false); }}
          >
            Cancel
          </button>
        </Show>
      </div>
    </header>
  );
}
