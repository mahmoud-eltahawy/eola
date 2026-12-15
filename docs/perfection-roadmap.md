# Course Navigation and Recommendations Plan

Status: implemented. English-only product, no i18n layer.
Courses, optional cross-course recommendations, course-grouped navigation and the overview/TopBar
changes are in place; `bun run courses` covers the behaviour. This replaces the earlier
graphics-track roadmap (which is implemented).

## Goal

Make the overview a general course map, not a hardcoded two-track page:

- hide the chapters bar on the overview;
- treat the two tracks as first-class **courses**;
- let any course optionally recommend another course, either after completion or at its
  last chapter;
- keep the system ready for future courses without changing the renderer.

## 1. Courses become data

Move course metadata out of the overview component into `src/content/curriculum.ts`
(or a new `src/content/courses.ts`):

```ts
export interface CourseRecommendation {
  readonly course: CourseId;
  readonly trigger: 'completion' | 'last-chapter';
  readonly note?: string;
}

export interface Course {
  readonly id: CourseId;
  readonly title: string;
  readonly blurb: string;
  readonly recommendations?: readonly CourseRecommendation[];
}
```

- `CourseId` is derived from `COURSES`, so adding a course updates the type.
- `CurriculumEntry.track` is renamed to `course` (one mechanical rename across entries,
  the overview and the TopBar).
- Each chapter belongs to exactly one course.
- A course with no `recommendations` simply shows nothing: the feature is optional.

## 2. TopBar

- `TopBar` gets a `showChapters` prop (default `true`).
- `App` passes `false` on the overview route.
- On the overview the header keeps the brand, overall progress and reset; the episode
  strip and previous/next chapter buttons are hidden (no empty `nav` landmark, no long
  tab trail of 24 links).

## 3. Overview page

- Group `CURRICULUM` by `course` with one pure helper; render only non-empty groups with
  `For`, so a third course needs only metadata and chapters.
- Derive every heading, count and blurb from `COURSES`; remove literals like
  “Sixteen core chapters”.
- Keep card numbering global and stable (position in `CURRICULUM`), even inside a group.
- Keep the thumbnail fallback for chapters without a generated image.
- Show prerequisites on graphics cards as today.
- When a course is complete, render a highlighted “Next course” card for every
  `completion` recommendation of that course.

## 4. Completion and recommendations

Add to `src/app/state.ts`:

- `courseComplete(courseId)`: every chapter in the course is `ready` **and** every
  checkpoint is passed. Strict on purpose: a course cannot claim completion while some
  content is hidden or unfinished.
- `recommendationsFor(courseId, trigger)`: the list from `COURSES`.

Surfaces:

- **Overview**: `completion` recommendations for a finished course.
- **Last chapter footer**: when the current chapter is the last of its course, show the
  `last-chapter` recommendation (or the `completion` one if the course is also complete).
  Link to the first ready chapter of the target course, with a secondary link to its
  overview section.
- No trigger, no UI.

## 5. Robustness

Tests for the course metadata:

- unique course ids;
- every recommendation points at an existing course;
- no self-recommendation and no duplicate `(course, trigger)` pair;
- every chapter's `course` exists;
- a course with zero chapters is handled;
- a recommendation to an empty course renders nothing.

Component behaviour:

- derive everything from data, no literal counts;
- empty groups are filtered out;
- cards without thumbnails still render;
- recommendation cards are normal links with text labels, not colour-only badges.

## 6. Accessibility

- axe on the overview, a chapter page and the quiz dialog.
- Recommendation cards are reachable in reading order with visible focus.
- Hiding the chapter strip on the overview leaves no empty landmark or hidden focusables.
- Lighthouse stays ≥ 95.

## 7. Verification

- `bun run check`, `bun run build`, `bun run perf`, `bun run accuracy`.
- e2e at desktop, 360 px and landscape.
- Playwright driver seeds `localStorage` to test both recommendation states (shown when
  the trigger is met, hidden otherwise).
- `bun run a11y`, `bun run lighthouse`, `bun run keyboard`.

## 8. Future extension

If courses later need separate landing pages or progress scopes, `Course` can grow fields
without changing the overview's rendering shape. The chapter id space (`chN`) stays global
and append-only, so old progress keys keep working.
