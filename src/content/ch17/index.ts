import type { Result } from '~/core/result';
import type { Scene } from '~/engine/types';
import { bindChapter } from '../assemble';
import type { Chapter } from '../types';
import compiled from './compiled';
import compose from './scenes/compose';
import lift from './scenes/lift';
import pointdir from './scenes/pointdir';
import translate from './scenes/translate';

/** Lesson scene names (`<!-- scene: name -->`) -> compiled modules. */
const SCENES: Readonly<Record<string, Scene>> = { translate, pointdir, lift, compose };

/** The chapter chunk's entry point: bind the compiled markdown to its scenes. */
export default function build(): Result<Chapter, string> {
  return bindChapter(compiled, 'Chapter 17', SCENES);
}
