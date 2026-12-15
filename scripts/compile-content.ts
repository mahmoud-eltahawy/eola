import { watch, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CURRICULUM } from '~/content/curriculum';
import { compileChapterFromDisk } from './content/fromDisk';
import { serializeChapter } from './content/serialize';

/**
 * Compile every ready chapter's markdown into `src/content/chNN/compiled.ts`.
 * `--watch` recompiles on markdown edits (keep it running next to `bun run dev`).
 */

const CONTENT_DIR = fileURLToPath(new URL('../src/content/', import.meta.url));

const compileAll = (): boolean => {
  let allOk = true;
  for (const entry of CURRICULUM.filter((c) => c.ready)) {
    const r = compileChapterFromDisk(entry.id);
    if (!r.ok) {
      console.error(`${entry.id}: ${r.error}`);
      allOk = false;
      continue;
    }
    writeFileSync(join(CONTENT_DIR, entry.id, 'compiled.ts'), serializeChapter(r.value));
    console.log(`wrote src/content/${entry.id}/compiled.ts`);
  }
  return allOk;
};

const main = (): void => {
  const allOk = compileAll();
  if (!process.argv.includes('--watch')) {
    if (!allOk) process.exitCode = 1;
    return;
  }
  console.log('watching src/content for markdown changes…');
  let timer: ReturnType<typeof setTimeout> | undefined;
  watch(CONTENT_DIR, { recursive: true }, (_event, file) => {
    if (typeof file !== 'string' || !file.endsWith('.md')) return;
    if (timer !== undefined) clearTimeout(timer);
    timer = setTimeout(() => { compileAll(); }, 120);
  });
};

if (import.meta.main) main();
