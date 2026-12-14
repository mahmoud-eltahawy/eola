import type { Result } from '~/core/result';
import type { Scene } from '~/engine/types';
import { bindChapter } from '../assemble';
import type { Chapter } from '../types';
import compiled from './compiled';
import decomposition from './scenes/decomposition';
import funcspace from './scenes/funcspace';
import poly from './scenes/poly';
import polybasis from './scenes/polybasis';
import svd from './scenes/svd';
import svdexplorer from './scenes/svdexplorer';

/** Lesson scene names (`<!-- scene: name -->`) -> compiled modules. */
const SCENES: Readonly<Record<string, Scene>> = { funcspace, poly, polybasis, svd, svdexplorer, decomposition };

/** The chapter chunk's entry point: bind the compiled markdown to its scenes. */
export default function chapter(): Result<Chapter, string> {
  return bindChapter(compiled, 'الفصل السابع', SCENES);
}
