import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CURRICULUM } from '~/content/curriculum';
import type { CheckpointPart, LessonPart, QuestionPart, QuizPart } from './content/parse';
import { parseLesson, parseQuizMd } from './content/parse';
import { discoverScenes, ROOT } from './scenes';

/**
 * Content-accuracy baseline: one checklist per chapter listing every numeric claim (math spans),
 * every checkpoint / quiz key and every scene claim, plus the structural checks that can be
 * automated. `bun run accuracy` verifies the structure; `bun run accuracy:update` rewrites
 * `docs/content-accuracy-baseline.md` for the human sign-off.
 */

const DOC = join(ROOT, 'docs/content-accuracy-baseline.md');

interface Claim {
  readonly text: string;
  readonly line: number;
}

export interface ChapterAudit {
  readonly id: string;
  readonly title: string;
  readonly lesson: LessonPart | undefined;
  readonly quiz: QuizPart | undefined;
  readonly glossary: readonly (readonly [string, string])[];
  readonly problems: readonly string[];
  readonly mathClaims: readonly (readonly [string, readonly Claim[]])[];
  readonly quizClaims: readonly (readonly [number, QuestionPart])[];
}

/** `$$…$$`, `` $`…`$ ``, `$…$` and ```` ```math ```` fences that contain a digit, deduplicated by text+line. */
function mathClaims(md: string): readonly Claim[] {
  const patterns: readonly RegExp[] = [
    /```math[ \t]*\n([\s\S]*?)\n[ \t]*```/g,
    /\$\$([\s\S]*?)\$\$/g,
    /\$`([\s\S]*?)`\$/g,
    /\$([^$\n]+?)\$/g,
  ];
  const seen = new Set<string>();
  const out: Claim[] = [];
  for (const re of patterns) {
    for (const m of md.matchAll(re)) {
      const text = (m[1] ?? '').trim();
      if (!/\d/.test(text)) continue;
      const line = md.slice(0, m.index).split('\n').length;
      const key = `${line}:${text}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ text, line });
    }
  }
  return out.sort((a, b) => a.line - b.line);
}

function checkpointText(cp: CheckpointPart): string {
  const answers = cp.answers.map((a, i) => `${i === cp.correct ? '✓' : '·'} ${a}`).join(' | ');
  return `Question: ${cp.question}\n  Answers: ${answers}\n  Explanation: ${cp.explanation}`;
}

function questionText(q: QuestionPart): string {
  const answers = q.answers.map((a, i) => `${i === q.correct ? '✓' : '·'} ${a}`).join(' | ');
  return `${q.question}\n  Answers: ${answers}\n  Explanation: ${q.explanation}`;
}

function sectionMath(s: LessonPart['sections'][number]): readonly Claim[] {
  const cp = s.checkpoint;
  const text = cp === undefined
    ? s.body
    : `${s.body}\n${cp.question}\n${cp.answers.join('\n')}\n${cp.explanation}`;
  return mathClaims(text);
}

function auditChapter(id: string, title: string, scenes: ReadonlyMap<string, { readonly id: string; readonly duration: number; readonly controls: readonly { readonly id: string; readonly min: number; readonly max: number; readonly step: number; readonly value: number }[] }>): ChapterAudit {
  const problems: string[] = [];
  const dir = join(ROOT, 'src/content', id);
  const lessonMd = readFileSync(join(dir, 'lesson.md'), 'utf8');
  const quizMd = readFileSync(join(dir, 'quiz.md'), 'utf8');
  const glossaryMd = readFileSync(join(dir, 'glossary.md'), 'utf8');

  const lesson = parseLesson(lessonMd);
  if (!lesson.ok) problems.push(lesson.error);
  const quiz = parseQuizMd(quizMd);
  if (!quiz.ok) problems.push(quiz.error);

  const glossary: (readonly [string, string])[] = [];
  for (const block of glossaryMd.split(/^## /m).slice(1)) {
    const [heading = '', ...body] = block.split('\n');
    glossary.push([heading.trim(), body.join('\n').trim()] as const);
  }

  const math: (readonly [string, readonly Claim[]])[] = [];
  if (lesson.ok) {
    lesson.value.sections.forEach((s, i) => {
      const key = `${id}/${s.scene}`;
      const scene = scenes.get(key);
      if (scene === undefined) {
        problems.push(`section ${i + 1} ("${s.title}") refers to missing scene "${key}"`);
      } else {
        if (scene.id !== key) problems.push(`section ${i + 1}: scene file ${key} declares id "${scene.id}"`);
        if (!(scene.duration > 0)) problems.push(`section ${i + 1}: scene ${key} has non-positive duration`);
        for (const c of scene.controls) {
          if (!(c.min < c.max)) problems.push(`section ${i + 1}: scene ${key} control "${c.id}" has min >= max`);
          if (!(c.step > 0)) problems.push(`section ${i + 1}: scene ${key} control "${c.id}" has step <= 0`);
          if (c.value < c.min || c.value > c.max) problems.push(`section ${i + 1}: scene ${key} control "${c.id}" value outside [min, max]`);
        }
      }
      if (s.checkpoint === undefined) problems.push(`section ${i + 1} ("${s.title}") has no checkpoint`);
      math.push([`Section ${i + 1}: ${s.title} · scene ${key}`, sectionMath(s)] as const);
    });
  }

  const quizClaims: (readonly [number, QuestionPart])[] = [];
  if (quiz.ok) {
    quiz.value.questions.forEach((q, i) => {
      quizClaims.push([i + 1, q] as const);
      if (new Set(q.answers).size !== q.answers.length) problems.push(`quiz question ${i + 1} has duplicate answers`);
    });
    const positions = quiz.value.questions.map((q) => q.correct);
    if (positions.length > 1 && new Set(positions).size === 1) problems.push('every quiz key is at the same position');
  }

  return { id, title, lesson: lesson.ok ? lesson.value : undefined, quiz: quiz.ok ? quiz.value : undefined, glossary, problems, mathClaims: math, quizClaims };
}

function sceneLines(audit: ChapterAudit): readonly string[] {
  const lines: string[] = [];
  if (audit.lesson === undefined) return lines;
  audit.lesson.sections.forEach((s, i) => {
    lines.push(`- [ ] Section ${i + 1} \`${s.scene}\`: check the figure against the scene code and its claims (id, duration, controls).`);
  });
  return lines;
}

function render(audits: readonly ChapterAudit[]): string {
  const lines: string[] = [
    '# Content accuracy baseline',
    '',
    '> Generated by `bun run accuracy:update` from `src/content/**`. Do not edit by hand: regenerate,',
    '> then tick the boxes during the human review. `bun run accuracy` only checks the structure.',
    '',
    'Convention: `[ ]` needs human review; `✓` in an answer list marks the recorded correct answer.',
    '',
  ];
  const totalProblems = audits.reduce((n, a) => n + a.problems.length, 0);
  lines.push('## Summary', '', '| Chapter | Sections | Checkpoints | Quiz questions | Math claims | Automated problems |', '|---|---|---|---|---|---|');
  for (const a of audits) {
    const sections = a.lesson?.sections.length ?? 0;
    const checkpoints = a.lesson?.sections.filter((s) => s.checkpoint !== undefined).length ?? 0;
    const questions = a.quiz?.questions.length ?? 0;
    const math = a.mathClaims.reduce((n, [, claims]) => n + claims.length, 0);
    lines.push(`| ${a.id} · ${a.title} | ${sections} | ${checkpoints} | ${questions} | ${math} | ${a.problems.length} |`);
  }
  lines.push('', `**Automated problems in total: ${totalProblems}** (details under each chapter).`, '');
  for (const a of audits) {
    lines.push(`## ${a.id} · ${a.title}`, '');
    if (a.problems.length > 0) {
      lines.push('### Automated check failed', '');
      for (const p of a.problems) lines.push(`- ✗ ${p}`);
      lines.push('');
    } else {
      lines.push('### Automated check', '', '- ✓ Every referenced scene exists and its data is consistent (id, duration, control bounds).', '');
    }
    lines.push('### Scene claims', '', ...sceneLines(a), '');
    lines.push('### Numeric claims (recompute each one)', '');
    for (const [where, claims] of a.mathClaims) {
      lines.push(`#### ${where}`, '');
      if (claims.length === 0) {
        lines.push('- No numeric claims.', '');
        continue;
      }
      for (const c of claims) lines.push(`- [ ] line ${c.line}: \`${c.text.replaceAll('`', '\\`')}\``);
      lines.push('');
    }
    if (a.lesson !== undefined) {
      lines.push('### Checkpoints', '');
      a.lesson.sections.forEach((s, i) => {
        if (s.checkpoint === undefined) {
          lines.push(`- [ ] Section ${i + 1}: no checkpoint (a gap in the curriculum).`);
          return;
        }
        lines.push(`- [ ] Section ${i + 1} (${s.title}):`, `  ${checkpointText(s.checkpoint).replaceAll('\n', '\n  ')}`);
      });
      lines.push('');
    }
    lines.push('### Quiz keys', '');
    for (const [n, q] of a.quizClaims) lines.push(`- [ ] Question ${n}:`, `  ${questionText(q).replaceAll('\n', '\n  ')}`);
    lines.push('', '### Terms', '');
    if (a.glossary.length === 0) lines.push('- No terms.');
    for (const [term, definition] of a.glossary) lines.push(`- [ ] ${term}: ${definition.split('\n')[0] ?? ''}`);
    lines.push('');
  }
  return lines.join('\n');
}

export interface ContentAudit {
  readonly audits: readonly ChapterAudit[];
  readonly problems: readonly string[];
}

/** Run every structural check over the authored content (used by the CLI and by `accuracy.test.ts`). */
export async function auditContent(): Promise<ContentAudit> {
  const scenes = await discoverScenes();
  const bySource = new Map(scenes.map((s) => [s.source, s.scene]));
  // During the English migration only ready chapters are part of the shipped product.
  const audits = CURRICULUM.filter((c) => c.ready).map((c) => auditChapter(c.id, c.title, bySource));
  return { audits, problems: audits.flatMap((a) => a.problems.map((p) => `${a.id}: ${p}`)) };
}

async function main(): Promise<void> {
  const update = process.argv.includes('--update');
  const { audits, problems } = await auditContent();
  if (update) {
    writeFileSync(DOC, render(audits));
    console.log(`accuracy: wrote docs/content-accuracy-baseline.md · ${audits.length} chapters · ${problems.length} automated problem(s)`);
  } else if (problems.length === 0) {
    console.log('accuracy: structural checks pass (the numeric checklist is a human sign-off: docs/content-accuracy-baseline.md)');
  }
  for (const p of problems) console.error(`  ✗ ${p}`);
  if (problems.length > 0) process.exitCode = 1;
}

if (import.meta.main) await main();
