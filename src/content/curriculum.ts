import type { ChapterId } from '~/core/chapterId';
import { andThen, err, tryAsync, type Result } from '~/core/result';
import type { Chapter } from './types';

export interface CurriculumEntry { readonly id: ChapterId; readonly title: string; readonly ready: boolean }

/** The whole course. `ready: false` entries have no content yet. */
export const CURRICULUM: readonly CurriculumEntry[] = [
  { id: 'ch01', title: 'المتجهات', ready: true },
  { id: 'ch02', title: 'التركيبات الخطية والأساس', ready: true },
  { id: 'ch03', title: 'المصفوفات والتحويلات', ready: true },
  { id: 'ch04', title: 'المعادلات والمصفوفة العكسية', ready: false },
  { id: 'ch05', title: 'الضرب القياسي والاتجاهي', ready: false },
  { id: 'ch06', title: 'القيم والمتجهات الذاتية', ready: false },
  { id: 'ch07', title: 'الفضاءات المجردة وSVD', ready: false },
];

/** A chapter chunk exports `build()`: it parses its markdown and returns the assembled chapter. */
interface ChapterModule { readonly default: () => Result<Chapter, string> }
type Loader = () => Promise<ChapterModule>;
/** One lazy chunk per chapter. */
const LOADERS: Readonly<Partial<Record<ChapterId, Loader>>> = {
  ch01: () => import('./ch01'),
  ch02: () => import('./ch02'),
  ch03: () => import('./ch03'),
};

export async function loadChapter(id: ChapterId): Promise<Result<Chapter, string>> {
  const loader = LOADERS[id];
  if (loader === undefined) return err(`Chapter ${id} is not available yet`);
  const loaded = await tryAsync(loader);
  return andThen(loaded, (m) => m.default());
}
