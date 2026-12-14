import type { Result } from '~/core/result';
import type { Scene } from '~/engine/types';
import { buildChapter } from '../assemble';
import type { Chapter } from '../types';
import glossaryMd from './glossary.md?raw';
import lessonMd from './lesson.md?raw';
import quizMd from './quiz.md?raw';
import addition from './scenes/addition';
import coords from './scenes/coords';
import cs from './scenes/cs';
import math from './scenes/math';
import numberLine from './scenes/numberLine';
import physics from './scenes/physics';
import scaling from './scenes/scaling';
import threeD from './scenes/threeD';

/** Lesson scene names (`<!-- scene: name -->`) -> compiled modules. */
const SCENES: Readonly<Record<string, Scene>> = {
  physics, cs, math, coords, threeD, numberLine, addition, scaling,
};

/** The chapter chunk's entry point: assemble from markdown at load time. */
export default function build(): Result<Chapter, string> {
  return buildChapter({ id: 'ch01', label: 'الفصل الأول', lessonMd, quizMd, glossaryMd, scenes: SCENES });
}
