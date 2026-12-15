import type { Result } from '~/core/result';
import type { Scene } from '~/engine/types';
import { bindChapter } from '../assemble';
import type { Chapter } from '../types';
import compiled from './compiled';
import mc from './scenes/mc';
import ray from './scenes/ray';
import raycircle from './scenes/raycircle';
import reflect from './scenes/reflect';

/** Lesson scene names (`<!-- scene: name -->`) -> compiled modules. */
const SCENES: Readonly<Record<string, Scene>> = { ray, raycircle, reflect, mc };

/** The chapter chunk's entry point: bind the compiled markdown to its scenes. */
export default function build(): Result<Chapter, string> {
  return bindChapter(compiled, 'Chapter 23', SCENES);
}
