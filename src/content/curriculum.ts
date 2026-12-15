import type { ChapterId } from '~/core/chapterId';
import { andThen, err, tryAsync, type Result } from '~/core/result';
import { courseById, type Course, type CourseId } from './courses';
import type { Chapter } from './types';

export interface CurriculumEntry {
  readonly id: ChapterId;
  readonly title: string;
  readonly ready: boolean;
  /** Which course this chapter belongs to (the overview groups by this). */
  readonly course: CourseId;
  /** Chapters worth reading first, shown on the overview. */
  readonly prerequisites?: readonly ChapterId[];
  /** Number of lesson sections (= checkpoints): progress and the overview page use it. */
  readonly sections: number;
  /** One-line orientation for the overview page. */
  readonly summary: string;
}

/** The whole course. `ready: false` entries have no content yet. */
export const CURRICULUM: readonly CurriculumEntry[] = [
  { id: 'ch01', title: 'Vectors', ready: true, course: 'core', sections: 8, summary: 'Arrows, lists and rules: one idea of addition and scaling that works everywhere.' },
  { id: 'ch02', title: 'Linear Combinations and Basis', ready: true, course: 'core', sections: 5, summary: 'Building vectors from other vectors: span, independence and basis.' },
  { id: 'ch03', title: 'Matrices and Transformations', ready: true, course: 'core', sections: 6, summary: 'A matrix is a map: its columns are where the basis vectors go; composition is multiplication; the determinant measures area.' },
  { id: 'ch04', title: 'Equations and the Inverse Matrix', ready: true, course: 'core', sections: 7, summary: 'Solving systems geometrically: intersections, inverses, column space, null space and rank.' },
  { id: 'ch05', title: 'Dot and Cross Products', ready: true, course: 'core', sections: 6, summary: 'The dot product measures projection and angle; the cross product gives a perpendicular vector and an area.' },
  { id: 'ch06', title: 'Eigenvalues and Eigenvectors', ready: true, course: 'core', sections: 5, summary: 'Directions that stay on their own line under a map, and the stretch factor that comes with them.' },
  { id: 'ch07', title: 'Abstract Spaces and SVD', ready: true, course: 'core', sections: 6, summary: 'From abstract vector spaces to the singular value decomposition: what a matrix really does.' },
  { id: 'ch08', title: 'Non-square Matrices', ready: true, course: 'core', sections: 4, summary: 'From the plane to 3D and back: dimensions do not always match.' },
  { id: 'ch09', title: "Cramer's Rule", ready: true, course: 'core', sections: 3, summary: 'Solving a system with determinants: each unknown is a ratio of areas.' },
  { id: 'ch10', title: 'Change of Basis', ready: true, course: 'core', sections: 4, summary: 'The same map seen through different eyes: what changing the basis means.' },
  { id: 'ch11', title: 'Composition and Matrix Multiplication', ready: true, course: 'core', sections: 4, summary: 'One map after another: why the order of multiplication matters.' },
  { id: 'ch12', title: 'Transformations in 3D', ready: true, course: 'core', sections: 3, summary: 'Rotation, volume and the determinant in three dimensions.' },
  { id: 'ch13', title: 'Duality', ready: true, course: 'core', sections: 3, summary: 'Linear functionals as vectors: the dot product as a map on the plane.' },
  { id: 'ch14', title: 'Applications: Markov Chains', ready: true, course: 'core', sections: 3, summary: 'Repeated transitions and a steady distribution: where does the chain settle?' },
  { id: 'ch15', title: 'Applications: PCA from SVD', ready: true, course: 'core', sections: 3, summary: 'From SVD to principal components: the axes that carry the most variance.' },
  { id: 'ch16', title: 'Solving Systems by Elimination', ready: true, course: 'core', sections: 3, summary: 'Gaussian elimination: simplify rows until the solution appears.' },
  { id: 'ch17', title: 'Affine Geometry and Homogeneous Coordinates', ready: true, course: 'graphics', prerequisites: ['ch03', 'ch11'], sections: 4, summary: 'Translation is not linear: lift the plane one dimension to make affine maps linear, and keep points and directions apart.' },
  { id: 'ch18', title: 'Projection and the Camera', ready: true, course: 'graphics', prerequisites: ['ch10', 'ch17'], sections: 4, summary: 'Projection drops a dimension, perspective divides by depth, and the view matrix is a change of basis.' },
  { id: 'ch19', title: 'Barycentric Coordinates and Interpolation', ready: true, course: 'graphics', prerequisites: ['ch05', 'ch18'], sections: 4, summary: 'Weights inside a triangle as area ratios, affine interpolation of attributes, and why perspective needs a correction.' },
  { id: 'ch20', title: 'Normals, Orthogonality and the Normal Matrix', ready: true, course: 'graphics', prerequisites: ['ch03', 'ch05'], sections: 4, summary: 'Orthogonal complements, projection, the inverse-transpose normal matrix, and Gram–Schmidt.' },
  { id: 'ch21', title: 'Rotations, Complex Numbers and Quaternions', ready: true, course: 'graphics', prerequisites: ['ch06', 'ch12'], sections: 4, summary: 'Complex multiplication as a 2D rotation, rotation matrices, unit quaternions, and SLERP.' },
  { id: 'ch22', title: 'Polynomial Curves and Surfaces', ready: true, course: 'graphics', prerequisites: ['ch02', 'ch11'], sections: 4, summary: 'Polynomial spaces, Bézier curves, de Casteljau, and tangents/normals from derivatives.' },
  { id: 'ch23', title: 'Rays, Linearity and Monte Carlo', ready: true, course: 'graphics', prerequisites: ['ch04', 'ch05'], sections: 4, summary: 'Ray intersections as linear systems, reflection across a normal, and Monte Carlo error as 1/√N.' },
  { id: 'ch24', title: 'Conditioning and Numerical Stability', ready: true, course: 'graphics', prerequisites: ['ch04', 'ch07'], sections: 4, summary: 'Norms, condition numbers, ill-conditioned systems, and floating-point cancellation.' },
];

/** A chapter chunk exports `build()`: it parses its markdown and returns the assembled chapter. */
interface ChapterModule { readonly default: () => Result<Chapter, string> }
type Loader = () => Promise<ChapterModule>;
/** One lazy chunk per chapter. */
const LOADERS: Readonly<Partial<Record<ChapterId, Loader>>> = {
  ch01: () => import('./ch01'),
  ch02: () => import('./ch02'),
  ch03: () => import('./ch03'),
  ch04: () => import('./ch04'),
  ch05: () => import('./ch05'),
  ch06: () => import('./ch06'),
  ch07: () => import('./ch07'),
  ch08: () => import('./ch08'),
  ch09: () => import('./ch09'),
  ch10: () => import('./ch10'),
  ch11: () => import('./ch11'),
  ch12: () => import('./ch12'),
  ch13: () => import('./ch13'),
  ch14: () => import('./ch14'),
  ch15: () => import('./ch15'),
  ch16: () => import('./ch16'),
  ch17: () => import('./ch17'),
  ch18: () => import('./ch18'),
  ch19: () => import('./ch19'),
  ch20: () => import('./ch20'),
  ch21: () => import('./ch21'),
  ch22: () => import('./ch22'),
  ch23: () => import('./ch23'),
  ch24: () => import('./ch24'),
};

/** Chapters of one course, in curriculum order. */
export const chaptersOf = (course: CourseId): readonly CurriculumEntry[] =>
  CURRICULUM.filter((c) => c.course === course);

/** The first available chapter of a course (the “start” link). */
export const firstReadyChapterOf = (course: CourseId): CurriculumEntry | undefined =>
  CURRICULUM.find((c) => c.course === course && c.ready);

/** The last chapter of a course (where its end-of-course recommendation appears). */
export const lastChapterOf = (course: CourseId): CurriculumEntry | undefined =>
  CURRICULUM.findLast((c) => c.course === course);

/** The course a chapter belongs to. */
export function courseOfChapter(id: ChapterId): Course | undefined {
  const entry = CURRICULUM.find((c) => c.id === id);
  return entry === undefined ? undefined : courseById(entry.course);
}

export async function loadChapter(id: ChapterId): Promise<Result<Chapter, string>> {
  const entry = CURRICULUM.find((c) => c.id === id);
  if (entry === undefined || !entry.ready) return err(`Chapter ${id} is not available yet`);
  const loader = LOADERS[id];
  if (loader === undefined) return err(`Chapter ${id} is not available yet`);
  const loaded = await tryAsync(loader);
  return andThen(loaded, (m) => m.default());
}
