import { For, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { ChapterId } from '~/core/chapterId';
import { COURSES, courseById, recommendationsFor, type Course, type CourseId, type CourseRecommendation } from '~/content/courses';
import { chaptersOf, CURRICULUM, firstReadyChapterOf } from '~/content/curriculum';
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
import { courseComplete, overallProgress, passedIn } from './state';
import { BTN_BASE, BTN_SOLID } from './ui';

const THUMBS: Readonly<Partial<Record<ChapterId, string>>> = {
  ch01: thumb01, ch02: thumb02, ch03: thumb03, ch04: thumb04,
  ch05: thumb05, ch06: thumb06, ch07: thumb07, ch08: thumb08,
  ch09: thumb09, ch10: thumb10, ch11: thumb11, ch12: thumb12,
  ch13: thumb13, ch14: thumb14, ch15: thumb15, ch16: thumb16, ch17: thumb17, ch18: thumb18, ch19: thumb19, ch20: thumb20, ch21: thumb21, ch22: thumb22, ch23: thumb23, ch24: thumb24,
};

const COURSE_CARD = 'flex flex-col overflow-hidden rounded-2xl border border-line bg-panel/60';

interface CourseStats {
  readonly done: number;
  readonly total: number;
  readonly percent: number;
}

/** The course map: one entry per course, with its own thumbnail and progress. */
export function Overview(): JSX.Element {
  const progress = (): CourseStats => overallProgress(CURRICULUM.filter((c) => c.ready));

  const statsOf = (course: Course): CourseStats => {
    let done = 0;
    let total = 0;
    for (const chapter of chaptersOf(course.id)) {
      done += passedIn(chapter.id, chapter.sections);
      total += chapter.sections;
    }
    return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
  };

  const startHref = (course: Course): string => {
    const first = firstReadyChapterOf(course.id);
    return first === undefined ? '?overview=1' : `?chapter=${first.id}`;
  };

  const courseHref = (id: CourseId): string => {
    const first = firstReadyChapterOf(id);
    return first === undefined ? '?overview=1' : `?chapter=${first.id}`;
  };

  const completionRecommendations = (course: Course): readonly CourseRecommendation[] | undefined => {
    if (!courseComplete(course.id)) return undefined;
    const list = recommendationsFor(course.id, 'completion');
    return list.length === 0 ? undefined : list;
  };

  return (
    <main class="mx-auto max-w-340 px-4 py-10 md:px-6">
      <header class="mb-8">
        <p class="mb-2 text-[13px] tracking-[.14em] text-accent">Course map</p>
        <h1 class="mb-3 text-fluid-h1 font-semibold text-white">Linear Algebra, Built Up</h1>
        <p class="max-w-160 leading-relaxed text-muted">
          Each card is one course. Open it to start at its first chapter, or follow the
          recommendation once you finish one.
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

      <div class="grid gap-4 md:grid-cols-2">
        <For each={COURSES}>
          {(course) => {
            const chapters = (): number => chaptersOf(course.id).length;
            const first = (): ReturnType<typeof firstReadyChapterOf> => firstReadyChapterOf(course.id);
            const stats = (): CourseStats => statsOf(course);
            return (
              <section id={`course-${course.id}`} data-course-card class={COURSE_CARD} aria-labelledby={`course-${course.id}-heading`}>
                <Show when={first()}>
                  {(chapter) => (
                    <Show
                      when={THUMBS[chapter().id]}
                      fallback={<div class="flex aspect-[8/5] items-center justify-center bg-bg font-mono text-4xl text-muted">{course.short}</div>}
                    >
                      {(src) => (
                        <img src={src()} alt={`Entry scene from ${course.title}`} loading="lazy" class="aspect-[8/5] w-full object-cover" />
                      )}
                    </Show>
                  )}
                </Show>
                <div class="flex flex-1 flex-col p-5">
                  <div class="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                    <h2 id={`course-${course.id}-heading`} class="text-xl font-semibold text-white">{course.title}</h2>
                    <span class="font-mono text-xs text-muted">{chapters()} chapters</span>
                  </div>
                  <p class="mb-4 text-sm leading-relaxed text-muted">{course.blurb}</p>
                  <div class="mb-4 flex items-center gap-3">
                    <div
                      class="h-1.5 flex-1 overflow-hidden rounded-full bg-white/8"
                      role="progressbar"
                      aria-label={`${course.title} progress`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={stats().percent}
                    >
                      <div class="h-full rounded-full bg-accent" style={{ width: `${stats().percent}%` }} />
                    </div>
                    <span class="shrink-0 font-mono text-xs text-muted">{stats().done}/{stats().total}</span>
                  </div>
                  <div class="mt-auto flex flex-wrap gap-2">
                    <a class={`${BTN_BASE} ${BTN_SOLID}`} href={startHref(course)}>
                      {courseComplete(course.id) ? 'Review' : stats().done > 0 ? 'Continue' : 'Start'} →
                    </a>
                  </div>
                  <Show when={completionRecommendations(course)}>
                    {(list) => (
                      <For each={list()}>
                        {(rec) => (
                          <Show when={courseById(rec.course)}>
                            {(target) => (
                              <div data-course-recommendation class="mt-4 rounded-xl border border-accent/50 bg-accent/8 p-4">
                                <p class="mb-1 text-[11px] font-semibold tracking-[.14em] text-accent uppercase">Next course</p>
                                <h3 class="mb-1 text-base font-semibold text-white">{target().title}</h3>
                                <p class="mb-2 text-sm leading-relaxed text-muted">{rec.note ?? target().blurb}</p>
                                <a class="text-sm font-semibold text-accent underline underline-offset-2" href={courseHref(target().id)}>Start →</a>
                              </div>
                            )}
                          </Show>
                        )}
                      </For>
                    )}
                  </Show>
                </div>
              </section>
            );
          }}
        </For>
      </div>
    </main>
  );
}
