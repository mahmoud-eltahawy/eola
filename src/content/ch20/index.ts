import type { Result } from '~/core/result';
import type { Scene } from '~/engine/types';
import { bindChapter } from '../assemble';
import type { Chapter } from '../types';
import compiled from './compiled';
import gramschmidt from './scenes/gramschmidt';
import normalmatrix from './scenes/normalmatrix';
import orthocomp from './scenes/orthocomp';
import proj from './scenes/proj';

/** Lesson scene names (`<!-- scene: name -->`) -> compiled modules. */
const SCENES: Readonly<Record<string, Scene>> = { orthocomp, proj, normalmatrix, gramschmidt };

/** The chapter chunk's entry point: bind the compiled markdown to its scenes. */
export default function build(): Result<Chapter, string> {
  return bindChapter(compiled, 'Chapter 20', SCENES);
}
