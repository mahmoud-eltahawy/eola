import type { Result } from '~/core/result';
import type { Scene } from '~/engine/types';
import { bindChapter } from '../assemble';
import type { Chapter } from '../types';
import compiled from './compiled';
import ndc from './scenes/ndc';
import ortho from './scenes/ortho';
import pinhole from './scenes/pinhole';
import view from './scenes/view';

/** Lesson scene names (`<!-- scene: name -->`) -> compiled modules. */
const SCENES: Readonly<Record<string, Scene>> = { ortho, pinhole, view, ndc };

/** The chapter chunk's entry point: bind the compiled markdown to its scenes. */
export default function build(): Result<Chapter, string> {
  return bindChapter(compiled, 'Chapter 18', SCENES);
}
