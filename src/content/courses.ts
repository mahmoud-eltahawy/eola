/**
 * Course metadata: the two (or more) tracks of the product, each with optional
 * recommendations to another course. Chapters point here through `CurriculumEntry.course`.
 */

export type RecommendationTrigger = 'completion' | 'last-chapter';

const COURSE_DATA = [
  {
    id: 'core',
    title: 'The core course',
    short: 'core',
    blurb: 'The spine of linear algebra: vectors, maps, spaces, determinants, eigen, SVD and applications.',
    recommendations: [
      {
        course: 'graphics',
        trigger: 'completion',
        note: 'You finished the core course. The graphics track applies it to cameras, shading, rotations, curves, sampling and numerics.',
      },
      {
        course: 'graphics',
        trigger: 'last-chapter',
        note: 'The graphics track applies these chapters to cameras, shading, rotations, curves, sampling and numerics.',
      },
    ],
  },
  {
    id: 'graphics',
    title: 'For graphics programmers',
    short: 'graphics',
    blurb: 'Projection, shading, rotations, curves, sampling and numerical stability.',
    recommendations: [
      {
        course: 'core',
        trigger: 'last-chapter',
        note: 'Revisit the core chapters that feed graphics: projection builds on non-square matrices, normals on dot and cross products.',
      },
    ],
  },
] as const;

export type CourseId = (typeof COURSE_DATA)[number]['id'];

export interface CourseRecommendation {
  readonly course: CourseId;
  readonly trigger: RecommendationTrigger;
  readonly note?: string;
}

export interface Course {
  readonly id: CourseId;
  readonly title: string;
  /** Compact label for the chapter strip separator. */
  readonly short: string;
  readonly blurb: string;
  readonly recommendations?: readonly CourseRecommendation[];
}

export const COURSES: readonly Course[] = COURSE_DATA;

export const courseById = (id: CourseId): Course | undefined => COURSES.find((c) => c.id === id);

export const recommendationsFor = (id: CourseId, trigger: RecommendationTrigger): readonly CourseRecommendation[] =>
  (courseById(id)?.recommendations ?? []).filter((r) => r.trigger === trigger);
