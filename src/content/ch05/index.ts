import type { Result } from '~/core/result';
import type { Scene } from '~/engine/types';
import { bindChapter } from '../assemble';
import type { Chapter } from '../types';
import compiled from './compiled';
import cross3d from './scenes/cross3d';
import crossarea from './scenes/crossarea';
import dot from './scenes/dot';
import dotangle from './scenes/dotangle';
import duality from './scenes/duality';
import projection from './scenes/projection';

/** Lesson scene names (`<!-- scene: name -->`) -> compiled modules. */
const SCENES: Readonly<Record<string, Scene>> = { projection, dot, dotangle, duality, cross3d, crossarea };

/** The chapter chunk's entry point: bind the compiled markdown to its scenes. */
export default function chapter(): Result<Chapter, string> {
  return bindChapter(compiled, 'الفصل الخامس', SCENES);
}
