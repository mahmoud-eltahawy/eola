import type { Result } from '~/core/result';
import type { Scene } from '~/engine/types';
import { buildChapter } from '../assemble';
import type { Chapter } from '../types';
import glossaryMd from './glossary.md?raw';
import lessonMd from './lesson.md?raw';
import quizMd from './quiz.md?raw';
import det from './scenes/det';
import matrix from './scenes/matrix';
import play from './scenes/play';

/** Lesson scene names (`<!-- scene: name -->`) -> compiled modules. */
const SCENES: Readonly<Record<string, Scene>> = { matrix, play, det };

/** The chapter chunk's entry point: assemble from markdown at load time. */
export default function chapter(): Result<Chapter, string> {
  return buildChapter({ id: 'ch03', label: 'الفصل الثالث', lessonMd, quizMd, glossaryMd, scenes: SCENES });
}
