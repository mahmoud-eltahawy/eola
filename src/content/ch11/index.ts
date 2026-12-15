import type { Result } from '~/core/result';
import type { Scene } from '~/engine/types';
import { bindChapter } from '../assemble';
import type { Chapter } from '../types';
import compiled from './compiled';
import compose2 from './scenes/compose2';
import matmul from './scenes/matmul';
import order from './scenes/order';

/** Lesson scene names (`<!-- scene: name -->`) -> compiled modules. */
const SCENES: Readonly<Record<string, Scene>> = { compose2, matmul, order };

/** The chapter chunk's entry point: bind the compiled markdown to its scenes. */
export default function chapter(): Result<Chapter, string> {
  return bindChapter(compiled, 'الفصل الحادي عشر', SCENES);
}
