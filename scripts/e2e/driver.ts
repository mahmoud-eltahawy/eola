/**
 * Browser side of the reload e2e (bundled and injected by `scripts/e2e.ts`).
 *
 * It drives the real built app through one checkpoint pass, waits until the pass and the active
 * section are persisted, reloads the page, and checks that both were restored. Results are POSTed
 * back to the Bun server that launched headless Firefox; the app is never modified for the test.
 *
 * The reduced-motion preference (set in the throwaway Firefox profile) skips the animation to its
 * final frame, so the checkpoint confirmation appears immediately.
 */
import { loadProgress, type Progress } from '~/app/persistence';
import ch01 from '~/content/ch01/compiled';
import { err, ok, type Result } from '~/core/result';

const STAGE_KEY = 'la-e2e-stage';
const REPORT_URL = '/__e2e/report';
const TIMEOUT_MS = 60_000;

interface Report {
  readonly ok: boolean;
  readonly stage: string;
  readonly detail: string;
}

const pageErrors: string[] = [];
window.addEventListener('error', (event) => { pageErrors.push(event.message); });
window.addEventListener('unhandledrejection', (event) => { pageErrors.push(String(event.reason)); });

const sleep = (ms: number): Promise<void> => new Promise((resolve) => { setTimeout(resolve, ms); });

/** Poll until `find` returns a value; a timeout is a failed step, never an exception. */
async function waitFor<T>(what: string, find: () => T | undefined, timeoutMs = TIMEOUT_MS): Promise<Result<T, string>> {
  const start = performance.now();
  for (;;) {
    const found = find();
    if (found !== undefined) return ok(found);
    if (performance.now() - start > timeoutMs) return err(`timed out waiting for ${what}`);
    await sleep(100);
  }
}

function buttonWithText(text: string): HTMLButtonElement | undefined {
  for (const button of document.querySelectorAll('button')) {
    if (button.textContent.includes(text)) return button;
  }
  return undefined;
}

function answerButtons(): HTMLButtonElement[] {
  const slot = document.querySelector('[data-checkpoint-slot]');
  return slot instanceof HTMLElement ? [...slot.querySelectorAll('button')] : [];
}

/** The section heading's text once it carries the ✓ pass mark. */
function passedMark(index: number): string | undefined {
  const heading = document.querySelector(`[data-index="${index}"] h2`);
  if (!(heading instanceof HTMLElement)) return undefined;
  const text = heading.textContent;
  return text.includes('✓') ? text : undefined;
}

function isActiveSection(index: number): boolean {
  const section = document.querySelector(`[data-index="${index}"]`);
  return section instanceof HTMLElement && section.className.includes('opacity-100');
}

/** What the page looks like when a step times out: active section, visible text, and page errors. */
function diagnostics(): string {
  const active = [...document.querySelectorAll('[data-index]')]
    .filter((el) => el instanceof HTMLElement && el.className.includes('opacity-100'))
    .map((el) => el.getAttribute('data-index') ?? '?');
  const slots = document.querySelectorAll('[data-checkpoint-slot]').length;
  const text = document.body.innerText.replace(/\s+/g, ' ').slice(0, 600);
  const stored = JSON.stringify(progress());
  return `active=[${active.join(',')}] slots=${slots} stored=${stored} text="${text}" errors=[${pageErrors.join(' | ')}]`;
}

const progress = (): Progress => loadProgress(window.localStorage);

const checkpointStored = (): boolean => progress().checkpoints['ch01:0'] === true;
const activeSectionStored = (): number | undefined => progress().sections['ch01'];

async function send(report: Report): Promise<void> {
  await fetch(REPORT_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(report),
  });
}

/** First visit: pass section 0's checkpoint, then reload once the progress is written. */
async function passCheckpoint(): Promise<Result<string, string>> {
  const checkpoint = ch01.sections[0]?.checkpoint;
  if (checkpoint === undefined) return err('ch01 section 0 has no compiled checkpoint');

  const confirm = await waitFor('the checkpoint confirmation', () => buttonWithText('فهمت، أظهر السؤال'));
  if (!confirm.ok) return err(`${confirm.error} (${diagnostics()})`);
  confirm.value.click();

  const answers = await waitFor('the checkpoint answers', () => {
    const shown = answerButtons();
    return shown.length === checkpoint.answers.length ? shown : undefined;
  });
  if (!answers.ok) return err(`${answers.error} (${diagnostics()})`);
  const answer = answers.value[checkpoint.correct];
  if (answer === undefined) return err(`no answer button at index ${checkpoint.correct}`);
  answer.click();

  const marked = await waitFor('the section ✓ mark', () => passedMark(0));
  if (!marked.ok) return err(`${marked.error} (${diagnostics()})`);

  const saved = await waitFor('the persisted active section', () => activeSectionStored() === 1 ? 1 : undefined);
  if (!saved.ok) return saved;
  if (!checkpointStored()) return err('the passed checkpoint was not written to storage');

  sessionStorage.setItem(STAGE_KEY, 'reload');
  location.reload();
  return ok('reloading');
}

/** After the reload: the app must hydrate the pass and resume on the same section. */
async function checkRestored(): Promise<Result<string, string>> {
  const marked = await waitFor('the restored section ✓ mark', () => passedMark(0));
  if (!marked.ok) return err(`${marked.error} (${diagnostics()})`);
  if (!checkpointStored()) return err('the passed checkpoint is missing from storage after reload');

  const active = await waitFor('the restored active section', () => isActiveSection(1) && activeSectionStored() === 1 ? 1 : undefined);
  if (!active.ok) return err(`${active.error} (${diagnostics()})`);
  return ok('checkpoint pass and active section survived a reload');
}

async function main(): Promise<void> {
  const stage = sessionStorage.getItem(STAGE_KEY);
  try {
    if (stage === 'reload') {
      const result = await checkRestored();
      await send(result.ok
        ? { ok: true, stage: 'reload', detail: result.value }
        : { ok: false, stage: 'reload', detail: result.error });
      return;
    }
    const result = await passCheckpoint();
    // On success the page is reloading; the second run reports.
    if (!result.ok) await send({ ok: false, stage: 'pass', detail: result.error });
  } catch (error: unknown) {
    await send({ ok: false, stage: stage ?? 'pass', detail: error instanceof Error ? error.message : String(error) });
  }
}

if (new URLSearchParams(window.location.search).get('e2e') === '1') void main();
