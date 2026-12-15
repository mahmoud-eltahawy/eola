import type { ChapterId } from '~/core/chapterId';
import { andThen, err, tryAsync, type Result } from '~/core/result';
import type { Chapter } from './types';

export interface CurriculumEntry { readonly id: ChapterId; readonly title: string; readonly ready: boolean }

/** The whole course. `ready: false` entries have no content yet. */
export const CURRICULUM: readonly CurriculumEntry[] = [
  { id: 'ch01', title: 'المتجهات', ready: true },
  { id: 'ch02', title: 'التركيبات الخطية والأساس', ready: true },
  { id: 'ch03', title: 'المصفوفات والتحويلات', ready: true },
  { id: 'ch04', title: 'المعادلات والمصفوفة العكسية', ready: true },
  { id: 'ch05', title: 'الضرب القياسي والاتجاهي', ready: true },
  { id: 'ch06', title: 'القيم والمتجهات الذاتية', ready: true },
  { id: 'ch07', title: 'الفضاءات المجردة وSVD', ready: true },
  { id: 'ch08', title: 'المصفوفات غير المربعة', ready: true },
  { id: 'ch09', title: 'قاعدة كرامر', ready: true },
  { id: 'ch10', title: 'تغيير الأساس', ready: true },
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
};

export async function loadChapter(id: ChapterId): Promise<Result<Chapter, string>> {
  const loader = LOADERS[id];
  if (loader === undefined) return err(`Chapter ${id} is not available yet`);
  const loaded = await tryAsync(loader);
  return andThen(loaded, (m) => m.default());
}
