import type { Result } from '~/core/result';
import type { Scene } from '~/engine/types';
import { buildChapter } from '../assemble';
import type { Chapter } from '../types';
import glossaryMd from './glossary.md?raw';
import lessonMd from './lesson.md?raw';
import quizMd from './quiz.md?raw';
import build from './scenes/build';
import lincomb from './scenes/lincomb';
import span from './scenes/span';

/** Lesson scene names (`<!-- scene: name -->`) -> compiled modules. */
const SCENES: Readonly<Record<string, Scene>> = { lincomb, build, span };

/** The chapter chunk's entry point: assemble from markdown at load time. */
export default function chapter(): Result<Chapter, string> {
  return buildChapter({ id: 'ch02', label: 'الفصل الثاني', lessonMd, quizMd, glossaryMd, scenes: SCENES });
}
