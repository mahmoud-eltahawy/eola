import type { Result } from '~/core/result';
import type { Scene } from '~/engine/types';
import { bindChapter } from '../assemble';
import type { Chapter } from '../types';
import compiled from './compiled';
import eigen from './scenes/eigen';
import eigencalc from './scenes/eigencalc';
import eigenplay from './scenes/eigenplay';
import eigenstretch from './scenes/eigenstretch';
import trace from './scenes/trace';

/** Lesson scene names (`<!-- scene: name -->`) -> compiled modules. */
const SCENES: Readonly<Record<string, Scene>> = { eigen, eigenplay, eigenstretch, eigencalc, trace };

/** The chapter chunk's entry point: bind the compiled markdown to its scenes. */
export default function chapter(): Result<Chapter, string> {
  return bindChapter(compiled, 'الفصل السادس', SCENES);
}
