import type { ChapterId } from '~/core/chapterId';
import { andThen, err, tryAsync, type Result } from '~/core/result';
import type { Chapter } from './types';

export interface CurriculumEntry {
  readonly id: ChapterId;
  readonly title: string;
  readonly ready: boolean;
  /** Number of lesson sections (= checkpoints): progress and the overview page use it. */
  readonly sections: number;
  /** One-line orientation for the overview page. */
  readonly summary: string;
}

/** The whole course. `ready: false` entries have no content yet. */
export const CURRICULUM: readonly CurriculumEntry[] = [
  { id: 'ch01', title: 'المتجهات', ready: true, sections: 8, summary: 'المتجه سهم وقائمة وقاعدة: جمع وضرب تصلح في كل سياق.' },
  { id: 'ch02', title: 'التركيبات الخطية والأساس', ready: true, sections: 5, summary: 'بناء المتجهات من غيرها: التركيبات الخطية والمدى والاستقلال والأساس.' },
  { id: 'ch03', title: 'المصفوفات والتحويلات', ready: true, sections: 6, summary: 'المصفوفة تحويل: أعمدتها صور الأساس، والتركيب ضرب، والمحدد تغيّر المساحة.' },
  { id: 'ch04', title: 'المعادلات والمصفوفة العكسية', ready: true, sections: 7, summary: 'حل الأنظمة هندسيًا: تقاطع ومعكوس وفضاء أعمدة وفضاء عدم ورتبة.' },
  { id: 'ch05', title: 'الضرب القياسي والاتجاهي', ready: true, sections: 6, summary: 'الضرب القياسي يقيس الإسقاط والزاوية، والاتجاهي يعطي عموديًا ومساحة.' },
  { id: 'ch06', title: 'القيم والمتجهات الذاتية', ready: true, sections: 5, summary: 'اتجاهات تبقى على استقامتها تحت التحويل، ومعامل التمدد الذي يلازمها.' },
  { id: 'ch07', title: 'الفضاءات المجردة وSVD', ready: true, sections: 6, summary: 'من الفضاء المجرد إلى تحليل القيم المفردة: ما تفعله المصفوفة حقًا.' },
  { id: 'ch08', title: 'المصفوفات غير المربعة', ready: true, sections: 4, summary: 'من المستوى إلى الفضاء الثلاثي والعكس: البعد لا يتساوى دائمًا.' },
  { id: 'ch09', title: 'قاعدة كرامر', ready: true, sections: 3, summary: 'حل النظام من المحددات: كل مجهول نسبة مساحتين.' },
  { id: 'ch10', title: 'تغيير الأساس', ready: true, sections: 4, summary: 'نفس التحويل بعيون مختلفة: ماذا يعني تغيير الأساس؟' },
  { id: 'ch11', title: 'التركيب وضرب المصفوفات', ready: true, sections: 4, summary: 'تطبيق تحويل بعد آخر: ترتيب الضرب ولماذا هو مهم.' },
  { id: 'ch12', title: 'التحويلات في الفضاء الثلاثي', ready: true, sections: 3, summary: 'الدوران والحجم والمحدد في ثلاثة أبعاد.' },
  { id: 'ch13', title: 'الازدواجية', ready: true, sections: 3, summary: 'الدوال الخطية كمتجهات: الضرب القياسي كتطبيق على المستوى.' },
  { id: 'ch14', title: 'تطبيقات: سلاسل ماركوف', ready: true, sections: 3, summary: 'انتقالات متكررة وتوزيع مستقر: أين تستقر السلسلة؟' },
  { id: 'ch15', title: 'تطبيقات: PCA من SVD', ready: true, sections: 3, summary: 'من SVD إلى تحليل المركبات: المحاور التي تحمل أكبر تباين.' },
  { id: 'ch16', title: 'حل الأنظمة بالحذف', ready: true, sections: 3, summary: 'الحذف الغاوسي: تبسيط الصفوف حتى يظهر الحل.' },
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
};

export async function loadChapter(id: ChapterId): Promise<Result<Chapter, string>> {
  const loader = LOADERS[id];
  if (loader === undefined) return err(`Chapter ${id} is not available yet`);
  const loaded = await tryAsync(loader);
  return andThen(loaded, (m) => m.default());
}
