import { For, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { ChapterId } from '~/core/chapterId';
import { CURRICULUM, type CurriculumEntry } from '~/content/curriculum';
import thumb01 from '~/assets/thumbs/ch01.webp';
import thumb02 from '~/assets/thumbs/ch02.webp';
import thumb03 from '~/assets/thumbs/ch03.webp';
import thumb04 from '~/assets/thumbs/ch04.webp';
import thumb05 from '~/assets/thumbs/ch05.webp';
import thumb06 from '~/assets/thumbs/ch06.webp';
import thumb07 from '~/assets/thumbs/ch07.webp';
import thumb08 from '~/assets/thumbs/ch08.webp';
import thumb09 from '~/assets/thumbs/ch09.webp';
import thumb10 from '~/assets/thumbs/ch10.webp';
import thumb11 from '~/assets/thumbs/ch11.webp';
import thumb12 from '~/assets/thumbs/ch12.webp';
import thumb13 from '~/assets/thumbs/ch13.webp';
import thumb14 from '~/assets/thumbs/ch14.webp';
import thumb15 from '~/assets/thumbs/ch15.webp';
import thumb16 from '~/assets/thumbs/ch16.webp';
import thumb17 from '~/assets/thumbs/ch17.webp';
import thumb18 from '~/assets/thumbs/ch18.webp';
import thumb19 from '~/assets/thumbs/ch19.webp';
import thumb20 from '~/assets/thumbs/ch20.webp';
import thumb21 from '~/assets/thumbs/ch21.webp';
import thumb22 from '~/assets/thumbs/ch22.webp';
import thumb23 from '~/assets/thumbs/ch23.webp';
import thumb24 from '~/assets/thumbs/ch24.webp';
import { attemptsIn, chapterComplete, overallProgress, passedIn } from './state';

const THUMBS: Readonly<Partial<Record<ChapterId, string>>> = {
  ch01: thumb01, ch02: thumb02, ch03: thumb03, ch04: thumb04,
  ch05: thumb05, ch06: thumb06, ch07: thumb07, ch08: thumb08,
  ch09: thumb09, ch10: thumb10, ch11: thumb11, ch12: thumb12,
  ch13: thumb13, ch14: thumb14, ch15: thumb15, ch16: thumb16, ch17: thumb17, ch18: thumb18, ch19: thumb19, ch20: thumb20, ch21: thumb21, ch22: thumb22, ch23: thumb23, ch24: thumb24,
};

const CARD = 'group flex flex-col overflow-hidden rounded-2xl border border-line bg-panel/60 no-underline transition hover:border-accent/60 hover:bg-panel';

const CORE = CURRICULUM.filter((c) => c.track === 'core');
const GRAPHICS = CURRICULUM.filter((c) => c.track === 'graphics');

/** The chapters overview: objectives, thumbnails and per-chapter progress, grouped by track. */
export function Overview(): JSX.Element {
  const progress = (): { readonly done: number; readonly total: number; readonly percent: number } =>
    overallProgress(CURRICULUM.filter((c) => c.ready));

  const numberOf = (c: CurriculumEntry): number => CURRICULUM.findIndex((e) => e.id === c.id) + 1;

  const cardBody = (c: CurriculumEntry): JSX.Element => {
    const prerequisites = c.prerequisites ?? [];
    return (
      <>
        <div class="relative aspect-[8/5] overflow-hidden bg-bg">
          <Show
            when={THUMBS[c.id]}
            fallback={<div class="flex size-full items-center justify-center font-mono text-3xl text-muted">{numberOf(c)}</div>}
          >
            {(src) => (
              <img src={src()} alt={`A scene from ${c.title}`} loading="lazy" class="size-full object-cover opacity-80 transition group-hover:opacity-100" />
            )}
          </Show>
          <div class="absolute inset-x-0 bottom-0 flex items-center justify-between bg-linear-to-t from-bg to-transparent px-3 pt-8 pb-2">
            <span class="font-mono text-xs text-muted">{numberOf(c)} / {CURRICULUM.length}</span>
            <Show when={!c.ready} fallback={
              <Show when={chapterComplete(c.id, c.sections)}>
                <span class="text-xs font-semibold text-ok">✓ Complete</span>
              </Show>
            }>
              <span class="text-xs font-semibold text-muted">Coming soon</span>
            </Show>
          </div>
        </div>
        <div class="flex flex-1 flex-col p-4">
          <h3 class="mb-1.5 text-lg font-semibold text-white group-hover:text-accent">{c.title}</h3>
          <p class="mb-3 flex-1 text-sm leading-relaxed text-muted">{c.summary}</p>
          <Show when={prerequisites.length > 0}>
            <p class="mb-2 text-xs text-muted">Builds on {prerequisites.join(' · ')}</p>
          </Show>
          <div class="flex items-center gap-2 text-xs text-muted">
            <span>{c.sections} sections</span>
            <span aria-hidden="true">·</span>
            <span>{passedIn(c.id, c.sections)} complete</span>
            <Show when={attemptsIn(c.id, c.sections) > 0}>
              <span aria-hidden="true">·</span>
              <span>{attemptsIn(c.id, c.sections)} attempts</span>
            </Show>
          </div>
        </div>
      </>
    );
  };

  const track = (entries: readonly CurriculumEntry[]): JSX.Element => (
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <For each={entries}>
        {(c) => (
          <Show when={c.ready} fallback={<div class={`${CARD} border-dashed`}>{cardBody(c)}</div>}>
            <a href={`?chapter=${c.id}`} class={CARD}>{cardBody(c)}</a>
          </Show>
        )}
      </For>
    </div>
  );

  return (
    <main class="mx-auto max-w-340 px-4 py-10 md:px-6">
      <header class="mb-8">
        <p class="mb-2 text-[13px] tracking-[.14em] text-accent">Course map</p>
        <h1 class="mb-3 text-fluid-h1 font-semibold text-white">Linear algebra, in two tracks</h1>
        <p class="max-w-160 leading-relaxed text-muted">
          Sixteen core chapters build the subject from vectors to the SVD. Eight graphics chapters apply
          it to cameras, shading, rotations, curves, sampling and numerics. Each chapter starts with
          something concrete, lets you move it on the canvas, and asks you to confirm your understanding.
        </p>
        <div class="mt-5 flex items-center gap-3">
          <div
            class="h-2 flex-1 overflow-hidden rounded-full bg-white/8"
            role="progressbar"
            aria-label="Your progress through the book"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress().percent}
          >
            <div class="h-full rounded-full bg-accent" style={{ width: `${progress().percent}%` }} />
          </div>
          <span class="shrink-0 font-mono text-sm text-muted">{progress().done}/{progress().total} · {progress().percent}%</span>
        </div>
      </header>

      <section class="mb-10" aria-labelledby="core-heading">
        <div class="mb-4">
          <h2 id="core-heading" class="text-xl font-semibold text-white">The core course</h2>
          <p class="text-sm text-muted">The spine: vectors, maps, spaces, determinants, eigen, SVD, applications.</p>
        </div>
        {track(CORE)}
      </section>

      <section aria-labelledby="graphics-heading">
        <div class="mb-4">
          <h2 id="graphics-heading" class="text-xl font-semibold text-white">For graphics programmers</h2>
          <p class="text-sm text-muted">Projection, shading, rotations, curves, sampling and numerical stability.</p>
        </div>
        {track(GRAPHICS)}
      </section>
    </main>
  );
}
