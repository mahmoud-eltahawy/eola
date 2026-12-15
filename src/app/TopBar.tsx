import { For, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { ChapterId } from '~/core/chapterId';
import { CURRICULUM } from '~/content/curriculum';

const PILL = 'rounded-full px-3 py-1 text-[13px] whitespace-nowrap no-underline';

export function TopBar(props: { readonly current: ChapterId | undefined }): JSX.Element {
  // Bring the current episode into view once the strip is laid out.
  requestAnimationFrame(() => {
    document.querySelector('.episodes a.bg-accent')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  });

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
    <header class="sticky top-0 z-30 flex items-center gap-4 border-b border-line bg-bg/90 px-5 py-2.5 backdrop-blur-md">
      <a class="font-bold whitespace-nowrap text-accent no-underline" href="?">جوهر الجبر الخطي</a>
      <nav class="episodes flex gap-1.5 overflow-x-auto [scrollbar-width:thin]" onWheel={onWheel}>
        <For each={CURRICULUM}>
          {(c, i) => (
            <Show
              when={c.ready}
              fallback={<span class={`${PILL} bg-white/4 text-muted opacity-45`} title="قريبًا">{i() + 1}. {c.title}</span>}
            >
              <a
                href={`?chapter=${c.id}`}
                class={`${PILL} ${c.id === props.current ? 'bg-accent font-semibold text-bg' : 'bg-white/5 text-muted hover:text-fg'}`}
              >
                {i() + 1}. {c.title}
              </a>
            </Show>
          )}
        </For>
      </nav>
    </header>
  );
}
