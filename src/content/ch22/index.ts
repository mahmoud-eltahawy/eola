import type { Result } from '~/core/result';
import type { Scene } from '~/engine/types';
import { bindChapter } from '../assemble';
import type { Chapter } from '../types';
import compiled from './compiled';
import bezier from './scenes/bezier';
import casteljau from './scenes/casteljau';
import derivative from './scenes/derivative';
import polyspace from './scenes/polyspace';

/** Lesson scene names (`<!-- scene: name -->`) -> compiled modules. */
const SCENES: Readonly<Record<string, Scene>> = { polyspace, bezier, casteljau, derivative };

/** The chapter chunk's entry point: bind the compiled markdown to its scenes. */
export default function build(): Result<Chapter, string> {
  return bindChapter(compiled, 'Chapter 22', SCENES);
}
