import type { Result } from '~/core/result';
import type { Scene } from '~/engine/types';
import { bindChapter } from '../assemble';
import type { Chapter } from '../types';
import compiled from './compiled';
import compose from './scenes/compose';
import det from './scenes/det';
import matrix from './scenes/matrix';
import nonlinear from './scenes/nonlinear';
import play from './scenes/play';

/** Lesson scene names (`<!-- scene: name -->`) -> compiled modules. */
const SCENES: Readonly<Record<string, Scene>> = { matrix, play, det, nonlinear, compose };

/** The chapter chunk's entry point: bind the compiled markdown to its scenes. */
export default function chapter(): Result<Chapter, string> {
  return bindChapter(compiled, 'الفصل الثالث', SCENES);
}
