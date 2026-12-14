import type { Result } from '~/core/result';
import type { Scene } from '~/engine/types';
import { bindChapter } from '../assemble';
import type { Chapter } from '../types';
import compiled from './compiled';
import build from './scenes/build';
import lincomb from './scenes/lincomb';
import skewed from './scenes/skewed';
import span from './scenes/span';

/** Lesson scene names (`<!-- scene: name -->`) -> compiled modules. */
const SCENES: Readonly<Record<string, Scene>> = { lincomb, build, span, skewed };

/** The chapter chunk's entry point: bind the compiled markdown to its scenes. */
export default function chapter(): Result<Chapter, string> {
  return bindChapter(compiled, 'الفصل الثاني', SCENES);
}
