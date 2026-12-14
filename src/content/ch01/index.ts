import type { Result } from '~/core/result';
import type { Scene } from '~/engine/types';
import { bindChapter } from '../assemble';
import type { Chapter } from '../types';
import compiled from './compiled';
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

/** The chapter chunk's entry point: bind the compiled markdown to its scenes. */
export default function build(): Result<Chapter, string> {
  return bindChapter(compiled, 'الفصل الأول', SCENES);
}
