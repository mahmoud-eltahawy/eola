import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CURRICULUM } from '~/content/curriculum';
import type { CompiledChapter } from '~/content/types';
import { compileChapterFromDisk } from './content/fromDisk';
import { serializeChapter } from './content/serialize';

/**
 * Content hygiene for review: regenerate every chapter in memory, compare with the committed
 * `compiled.ts`, and print a per-chapter summary (changed line counts + structural deltas) instead
 * of dumping ~970 KB of generated diff. Exits 1 when anything is stale; the freshness test in
 * `src/content/content.test.ts` stays the gate, this is the reviewable report.
 */

const CONTENT_DIR = fileURLToPath(new URL('../src/content/', import.meta.url));

/** Length of the longest common subsequence of lines (rolling row: O(min) memory). */
export function commonLines(a: readonly string[], b: readonly string[]): number {
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  let prev = new Array<number>(short.length + 1).fill(0);
  for (const line of long) {
    const row = new Array<number>(short.length + 1).fill(0);
    for (let j = 1; j <= short.length; j += 1) {
      row[j] = line === short[j - 1] ? (prev[j - 1] ?? 0) + 1 : Math.max(prev[j] ?? 0, row[j - 1] ?? 0);
    }
    prev = row;
  }
  return prev[short.length] ?? 0;
}

/** Added / removed line counts between two texts. */
export function lineDelta(committed: string, fresh: string): { readonly added: number; readonly removed: number } {
  const a = committed.split('\n');
  const b = fresh.split('\n');
  const common = commonLines(a, b);
  return { added: b.length - common, removed: a.length - common };
}

const checkpoints = (ch: CompiledChapter): number => ch.sections.filter((s) => s.checkpoint !== undefined).length;

/** Human summary of what changed structurally (line counts alone hide the meaning). */
export function summarizeDelta(committed: CompiledChapter, fresh: CompiledChapter): readonly string[] {
  const out: string[] = [];
  const count = (name: string, a: number, b: number): void => { if (a !== b) out.push(`${name} ${a}→${b}`); };
  if (committed.title !== fresh.title) out.push('title changed');
  count('sections', committed.sections.length, fresh.sections.length);
  count('checkpoints', checkpoints(committed), checkpoints(fresh));
  count('quiz questions', committed.quiz.questions.length, fresh.quiz.questions.length);
  count('glossary', committed.glossary.length, fresh.glossary.length);
  count('threshold%', Math.round(committed.quiz.passThreshold * 100), Math.round(fresh.quiz.passThreshold * 100));
  return out;
}

const isCompiledChapter = (v: unknown): v is CompiledChapter =>
  typeof v === 'object' && v !== null && 'id' in v && 'sections' in v && 'quiz' in v && 'glossary' in v;

async function main(): Promise<void> {
  let stale = 0;
  for (const entry of CURRICULUM.filter((c) => c.ready)) {
    const fresh = compileChapterFromDisk(entry.id);
    if (!fresh.ok) {
      console.error(`✗ ${entry.id}: compile error: ${fresh.error}`);
      stale += 1;
      continue;
    }
    const file = join(CONTENT_DIR, entry.id, 'compiled.ts');
    const committedText = readFileSync(file, 'utf8');
    const freshText = serializeChapter(fresh.value);
    if (committedText === freshText) {
      console.log(`✓ ${entry.id}`);
      continue;
    }
    stale += 1;
    const { added, removed } = lineDelta(committedText, freshText);
    const mod: unknown = await import(file);
    const committed = typeof mod === 'object' && mod !== null && 'default' in mod ? mod.default : undefined;
    const summary = isCompiledChapter(committed) ? summarizeDelta(committed, fresh.value) : ['committed file unreadable'];
    console.log(`✗ ${entry.id}: +${added}/−${removed} lines${summary.length === 0 ? '' : ` · ${summary.join(' · ')}`}`);
  }
  if (stale > 0) {
    console.error(`\n${stale} chapter(s) stale: run \`bun run content:compile\` and review the changes above.`);
    process.exitCode = 1;
  } else {
    console.log('\nall compiled content is up to date.');
  }
}

if (import.meta.main) await main();
