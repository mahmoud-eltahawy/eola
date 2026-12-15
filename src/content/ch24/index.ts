import type { Result } from '~/core/result';
import type { Scene } from '~/engine/types';
import { bindChapter } from '../assemble';
import type { Chapter } from '../types';
import cancel from './scenes/cancel';
import cond from './scenes/cond';
import compiled from './compiled';
import illcond from './scenes/illcond';
import norms from './scenes/norms';

/** Lesson scene names (`<!-- scene: name -->`) -> compiled modules. */
const SCENES: Readonly<Record<string, Scene>> = { norms, cond, illcond, cancel };

/** The chapter chunk's entry point: bind the compiled markdown to its scenes. */
export default function build(): Result<Chapter, string> {
  return bindChapter(compiled, 'Chapter 24', SCENES);
}
