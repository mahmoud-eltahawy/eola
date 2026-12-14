import type { Result } from '~/core/result';
import type { Scene } from '~/engine/types';
import { bindChapter } from '../assemble';
import type { Chapter } from '../types';
import compiled from './compiled';
import colspace from './scenes/colspace';
import intersection from './scenes/intersection';
import inverse from './scenes/inverse';
import line from './scenes/line';
import nullspace from './scenes/nullspace';
import nosolution from './scenes/nosolution';
import rank from './scenes/rank';

/** Lesson scene names (`<!-- scene: name -->`) -> compiled modules. */
const SCENES: Readonly<Record<string, Scene>> = { line, intersection, inverse, nosolution, colspace, nullspace, rank };

/** The chapter chunk's entry point: bind the compiled markdown to its scenes. */
export default function chapter(): Result<Chapter, string> {
  return bindChapter(compiled, 'الفصل الرابع', SCENES);
}
