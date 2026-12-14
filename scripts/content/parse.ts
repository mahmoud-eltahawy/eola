import { isTermKey, type TermKey } from '~/core/terms';
import { err, ok, type Result } from '~/core/result';

/**
 * Markdown content grammars (one per file type), documented in the README:
 * - `lesson.md`:   `# title`, summary preamble, `## section` + `<!-- scene: name -->` + prose
 * - `quiz.md`:     optional `<!-- threshold: 0.7 -->`, `## question`, task-list answers, `> [!NOTE]` explanation
 * - `glossary.md`: `## {{term}}` headings, definition body
 * Structural mistakes are `Err`s, so a broken chapter fails loudly at load instead of rendering wrong.
 */

// ---- shared markdown structure ----------------------------------------------------------------

/** One flag per line: `true` when the line belongs to a fenced code block (fences included). */
function fencedLines(lines: readonly string[]): readonly boolean[] {
  const flags: boolean[] = [];
  let fence: { readonly ch: string; readonly len: number } | undefined;
  for (const line of lines) {
    if (fence === undefined) {
      const run = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
      if (run === undefined) {
        flags.push(false);
        continue;
      }
      fence = { ch: run[0] ?? '`', len: run.length };
      flags.push(true);
      continue;
    }
    flags.push(true);
    const close = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(line)?.[1];
    if (close !== undefined && (close[0] ?? '') === fence.ch && close.length >= fence.len) fence = undefined;
  }
  return flags;
}

/** `# Title` on the first non-empty line, removed from the rest. */
export function takeTitle(md: string): { readonly title: string | undefined; readonly rest: string } {
  const lines = md.split('\n');
  let i = 0;
  while (i < lines.length && (lines[i] ?? '').trim() === '') i++;
  const line = lines[i] ?? '';
  if (!line.startsWith('# ')) return { title: undefined, rest: md };
  return { title: line.slice(2).trim(), rest: lines.slice(i + 1).join('\n') };
}

export interface MdBlock { readonly heading: string; readonly body: string }
export interface SplitMd { readonly preamble: string; readonly blocks: readonly MdBlock[] }

/** Split on `## ` headings (never inside fenced code); the text before the first heading is the preamble. */
export function splitH2(md: string): SplitMd {
  const lines = md.split('\n');
  const fenced = fencedLines(lines);
  const preamble: string[] = [];
  const blocks: { heading: string; body: string[] }[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    if (fenced[i] !== true && line.startsWith('## ')) {
      blocks.push({ heading: line.slice(3).trim(), body: [] });
      continue;
    }
    const last = blocks.at(-1);
    if (last === undefined) preamble.push(line);
    else last.body.push(line);
  }
  return {
    preamble: preamble.join('\n').trim(),
    blocks: blocks.map((b) => ({ heading: b.heading, body: b.body.join('\n').trim() })),
  };
}

export interface Directive { readonly key: string; readonly value: string }
const DIRECTIVE_RE = /^<!--\s*([a-z-]+)\s*:\s*(.*?)\s*-->$/;

/** A `<!-- key: value -->` comment on the first non-empty line of `body`, removed from the rest. */
export function takeDirective(body: string): { readonly directive: Directive | undefined; readonly rest: string } {
  const lines = body.split('\n');
  let i = 0;
  while (i < lines.length && (lines[i] ?? '').trim() === '') i++;
  const m = DIRECTIVE_RE.exec((lines[i] ?? '').trim());
  if (m === null) return { directive: undefined, rest: body.trim() };
  return {
    directive: { key: m[1] ?? '', value: m[2] ?? '' },
    rest: lines.slice(i + 1).join('\n').trim(),
  };
}

// ---- lesson.md --------------------------------------------------------------------------------

export type CheckpointPart =
  | {
      readonly kind: 'question';
      readonly question: string;
      readonly answers: readonly string[];
      readonly correct: number;
      readonly explanation: string;
    }
  | { readonly kind: 'task'; readonly prompt: string };

export interface LessonSectionPart {
  readonly title: string;
  readonly scene: string;
  readonly body: string;
  readonly checkpoint?: CheckpointPart;
}
export interface LessonPart {
  readonly title: string;
  readonly summary: string;
  readonly sections: readonly LessonSectionPart[];
}

interface AnswerLine { readonly text: string; readonly checked: boolean }
interface AnswersAndNote { readonly answers: readonly AnswerLine[]; readonly note: string }

/** Task-list answers (`- [ ] text`, exactly one style of `[x]`) and the `> [!NOTE]` explanation after them. */
function parseAnswersAndNote(body: string, where: string): Result<AnswersAndNote, string> {
  const answers: AnswerLine[] = [];
  const note: string[] = [];
  let noteStarted = false;
  for (const line of body.split('\n')) {
    const answer = /^\s*[-*] \[( |x|X)\] (.*)$/.exec(line);
    if (answer !== null) {
      answers.push({ checked: (answer[1] ?? ' ') !== ' ', text: (answer[2] ?? '').trim() });
      continue;
    }
    if (/^\s*>/.test(line)) {
      const inner = line.replace(/^\s*> ?/, '');
      const marker = /^\[!NOTE\][ \t]*(.*)$/.exec(inner);
      if (marker !== null) {
        noteStarted = true;
        const first = marker[1] ?? '';
        if (first !== '') note.push(first);
        continue;
      }
      if (!noteStarted) return err(`${where}: the explanation must start with "> [!NOTE]"`);
      note.push(inner);
      continue;
    }
    if (line.trim() === '') continue;
    return err(`${where}: unexpected content "${line.trim()}" (answers are "- [ ] text", the explanation is "> [!NOTE]")`);
  }
  return ok({ answers, note: note.join('\n').trim() });
}

const CHECK_LINE = /^<!-- check: (question|task) -->$/;

/** Split a section body at its `<!-- check: question|task -->` marker. */
function splitCheck(body: string): { readonly body: string; readonly kind: 'question' | 'task' | undefined; readonly source: string } {
  const lines = body.split('\n');
  const at = lines.findIndex((l) => CHECK_LINE.test(l.trim()));
  if (at < 0) return { body: body.trim(), kind: undefined, source: '' };
  const kind = /^<!-- check: (question|task) -->$/.exec((lines[at] ?? '').trim())?.[1];
  return {
    body: lines.slice(0, at).join('\n').trim(),
    kind: kind === 'task' ? 'task' : 'question',
    source: lines.slice(at + 1).join('\n').trim(),
  };
}

function parseCheckpoint(kind: 'question' | 'task', source: string, where: string): Result<CheckpointPart, string> {
  if (kind === 'task') {
    return source === '' ? err(`${where}: a task checkpoint needs a prompt line`) : ok({ kind: 'task', prompt: source });
  }
  const lines = source.split('\n');
  const firstAnswer = lines.findIndex((l) => /^\s*[-*] \[( |x|X)\] /.test(l));
  if (firstAnswer < 0) return err(`${where}: a question checkpoint needs "- [ ]" answers`);
  const question = lines.slice(0, firstAnswer).join('\n').trim();
  if (question === '') return err(`${where}: a question checkpoint needs question text before the answers`);
  const parsed = parseAnswersAndNote(lines.slice(firstAnswer).join('\n'), where);
  if (!parsed.ok) return err(parsed.error);
  const { answers, note } = parsed.value;
  if (answers.length < 3) return err(`${where}: a checkpoint needs at least 3 answers`);
  const checked = answers.filter((a) => a.checked).length;
  if (checked !== 1) return err(`${where} must have exactly one checked answer, has ${checked}`);
  if (note === '') return err(`${where} is missing its "> [!NOTE]" explanation`);
  return ok({
    kind: 'question',
    question,
    answers: answers.map((a) => a.text),
    correct: answers.findIndex((a) => a.checked),
    explanation: note,
  });
}

export function parseLesson(md: string): Result<LessonPart, string> {
  const { title, rest } = takeTitle(md);
  if (title === undefined) return err('lesson.md: the first line must be "# Title"');
  const split = splitH2(rest);
  if (split.blocks.length === 0) return err('lesson.md: no "## " sections');
  const sections: LessonSectionPart[] = [];
  for (const [i, block] of split.blocks.entries()) {
    const where = `lesson.md: section ${i + 1} ("${block.heading}")`;
    const { directive, rest: rawBody } = takeDirective(block.body);
    if (directive === undefined) return err(`${where} is missing <!-- scene: name -->`);
    if (directive.key !== 'scene') return err(`${where}: unknown directive "${directive.key}" (only "scene")`);
    if (directive.value === '') return err(`${where}: empty scene name`);
    const { body, kind, source } = splitCheck(rawBody);
    if (body === '') return err(`${where} has no text`);
    const checkpoint = kind === undefined ? undefined : parseCheckpoint(kind, source, `${where} checkpoint`);
    if (checkpoint !== undefined && !checkpoint.ok) return err(checkpoint.error);
    sections.push({
      title: block.heading,
      scene: directive.value,
      body,
      ...(checkpoint === undefined ? {} : { checkpoint: checkpoint.value }),
    });
  }
  return ok({ title, summary: split.preamble, sections });
}

// ---- quiz.md ----------------------------------------------------------------------------------

export interface QuestionPart {
  readonly kind: 'choice' | 'boolean';
  readonly question: string;
  readonly answers: readonly string[];
  /** Index into `answers`. */
  readonly correct: number;
  readonly explanation: string;
}
export interface QuizPart { readonly passThreshold: number; readonly questions: readonly QuestionPart[] }

const DEFAULT_THRESHOLD = 0.7;

function parseQuestion(heading: string, body: string, n: number): Result<QuestionPart, string> {
  const where = `quiz.md: question ${n}`;
  if (heading === '') return err(`${where} has an empty "## " heading`);
  const { directive, rest } = takeDirective(body);
  if (directive !== undefined && directive.key !== 'type') {
    return err(`${where}: unknown directive "${directive.key}" (only "type")`);
  }
  if (directive !== undefined && directive.value !== 'boolean' && directive.value !== 'choice') {
    return err(`${where}: "type" must be "choice" or "boolean", got "${directive.value}"`);
  }
  const kind = directive?.value === 'boolean' ? 'boolean' : 'choice';
  const parsed = parseAnswersAndNote(rest, where);
  if (!parsed.ok) return err(parsed.error);
  const { answers, note: explanation } = parsed.value;
  if (answers.length < 2) return err(`${where} needs at least two answers`);
  const correct = answers.findIndex((a) => a.checked);
  const checked = answers.filter((a) => a.checked).length;
  if (checked !== 1) return err(`${where} must have exactly one checked answer, has ${checked}`);
  if (kind === 'boolean' && (answers.length !== 2 || answers[0]?.text !== 'صحيح' || answers[1]?.text !== 'خطأ')) {
    return err(`${where} is boolean: answers must be exactly "صحيح" then "خطأ"`);
  }
  if (explanation === '') return err(`${where} is missing its "> [!NOTE]" explanation`);
  return ok({ kind, question: heading, answers: answers.map((a) => a.text), correct, explanation });
}

export function parseQuizMd(md: string): Result<QuizPart, string> {
  const { directive, rest } = takeDirective(md);
  let passThreshold = DEFAULT_THRESHOLD;
  if (directive !== undefined) {
    if (directive.key !== 'threshold') return err(`quiz.md: unknown directive "${directive.key}" (only "threshold")`);
    const n = Number(directive.value);
    if (!Number.isFinite(n) || n <= 0 || n > 1) return err(`quiz.md: threshold must be in (0, 1], got "${directive.value}"`);
    passThreshold = n;
  }
  const split = splitH2(rest);
  if (split.blocks.length === 0) return err('quiz.md: no "## " questions');
  const questions: QuestionPart[] = [];
  for (const [i, block] of split.blocks.entries()) {
    const q = parseQuestion(block.heading, block.body, i + 1);
    if (!q.ok) return q;
    questions.push(q.value);
  }
  return ok({ passThreshold, questions });
}

// ---- matrix lint ------------------------------------------------------------------------------

/** Matrix-like environments whose rows must all have the same number of `&`-separated cells. */
const MATRIX_ENV_RE = /\\begin\{(pmatrix|bmatrix|Bmatrix|vmatrix|Vmatrix|smallmatrix|array)\}(\{[^}]*\})?([\s\S]*?)\\end\{\1\}/g;

/** A ragged row (e.g. `\begin{pmatrix} a & b \\ c \end{pmatrix}`) renders silently misaligned, so it is an error. */
export function matrixShapeErrors(raw: string): readonly string[] {
  const errors: string[] = [];
  for (const m of raw.matchAll(MATRIX_ENV_RE)) {
    const rows = (m[3] ?? '')
      .split(/\\\\/)
      .map((r) => r.replace(/\\hline/g, '').replace(/^\[[^\]]*\]/, '').trim())
      .filter((r) => r !== '');
    const counts = rows.map((r) => r.split('&').length);
    const expected = counts[0];
    const bad = counts.findIndex((c) => c !== expected);
    if (expected !== undefined && bad >= 0) {
      errors.push(`matrix row ${bad + 1} has ${counts[bad] ?? 0} columns, expected ${expected}: ${m[0]}`);
    }
  }
  return errors;
}

// ---- glossary.md ------------------------------------------------------------------------------

export function parseGlossaryMd(md: string): Result<readonly (readonly [TermKey, string])[], string> {
  const split = splitH2(md);
  if (split.preamble !== '') return err('glossary.md: text before the first "## {{term}}" heading');
  const entries: (readonly [TermKey, string])[] = [];
  const seen = new Set<TermKey>();
  for (const block of split.blocks) {
    const key = /^\{\{(\w+)\}\}$/.exec(block.heading)?.[1];
    if (key === undefined) return err(`glossary.md: heading "${block.heading}" must be exactly {{term}}`);
    if (!isTermKey(key)) return err(`glossary.md: unknown term "${key}"`);
    if (seen.has(key)) return err(`glossary.md: duplicate term "${key}"`);
    if (block.body === '') return err(`glossary.md: "${key}" has no definition`);
    seen.add(key);
    entries.push([key, block.body]);
  }
  return ok(entries);
}
