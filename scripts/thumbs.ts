/**
 * Chapter thumbnails for the overview page: crop the first desktop frame of each chapter's
 * opening scene out of the committed visual baseline and resize it.
 *
 * The visual suite already renders every scene, so this is a cheap, honest derivative of it:
 * `bun run thumbs` after `bun run visual:update` (needs ImageMagick, like the visual suite).
 */
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { CURRICULUM } from '~/content/curriculum';
import { ROOT } from './scenes';

const BASELINES = join(ROOT, 'tests/visual/baselines');
const OUT = join(ROOT, 'src/assets/thumbs');
const CELL = '512x320+0+34';

async function thumbnail(id: string): Promise<string | undefined> {
  const lesson = await Bun.file(join(ROOT, 'src/content', id, 'lesson.md')).text();
  const scene = /<!--\s*scene:\s*([a-z0-9-]+)\s*-->/i.exec(lesson)?.[1];
  if (scene === undefined) return `${id}: no scene directive`;
  const baseline = join(BASELINES, `${id}-${scene}.webp`);
  if (!existsSync(baseline)) return `${id}: missing baseline ${baseline}`;
  const out = join(OUT, `${id}.webp`);
  const proc = Bun.spawn([
    'magick', baseline, '-crop', CELL, '+repage', '-resize', '480x300!', out,
  ], { stdout: 'ignore', stderr: 'pipe' });
  const code = await proc.exited;
  if (code !== 0) return `${id}: magick exited ${code}: ${await new Response(proc.stderr).text()}`;
  return undefined;
}

mkdirSync(OUT, { recursive: true });
const failures: string[] = [];
for (const entry of CURRICULUM) {
  if (!entry.ready) continue;
  const failure = await thumbnail(entry.id);
  if (failure !== undefined) failures.push(failure);
}
if (failures.length > 0) {
  console.error(`thumbs: ${failures.length} failed:\n${failures.join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`thumbs: wrote ${CURRICULUM.filter((c) => c.ready).length} thumbnails to ${OUT}`);
}
