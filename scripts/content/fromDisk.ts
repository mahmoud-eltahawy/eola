import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ChapterId } from '~/core/chapterId';
import { err, type Result } from '~/core/result';
import type { CompiledChapter } from '~/content/types';
import { compileChapter } from './compile';

const CONTENT_DIR = fileURLToPath(new URL('../../src/content/', import.meta.url));

/** Read a chapter's markdown + scene names from disk and compile it. */
export function compileChapterFromDisk(id: ChapterId): Result<CompiledChapter, string> {
  try {
    const dir = join(CONTENT_DIR, id);
    const read = (name: string): string => readFileSync(join(dir, name), 'utf8');
    const sceneNames = readdirSync(join(dir, 'scenes'))
      .filter((f) => f.endsWith('.ts'))
      .map((f) => f.slice(0, -3));
    return compileChapter({
      id,
      lessonMd: read('lesson.md'),
      quizMd: read('quiz.md'),
      glossaryMd: read('glossary.md'),
      sceneNames,
    });
  } catch (e: unknown) {
    return err(e instanceof Error ? e.message : String(e));
  }
}
