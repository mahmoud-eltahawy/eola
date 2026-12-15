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
import axe from 'axe-core';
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

function slotButtonWithText(text: string): HTMLButtonElement | undefined {
  return answerButtons().find((b) => b.textContent.includes(text));
}

function focusedText(): string {
  return document.activeElement instanceof HTMLElement ? document.activeElement.textContent : '';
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
  return section instanceof HTMLElement && section.getAttribute('data-active') === 'true';
}

/** What the page looks like when a step times out: active section, visible text, and page errors. */
function diagnostics(): string {
  const active = [...document.querySelectorAll('[data-index]')]
    .filter((el) => el instanceof HTMLElement && el.getAttribute('data-active') === 'true')
    .map((el) => el.getAttribute('data-index') ?? '?');
  const slots = document.querySelectorAll('[data-checkpoint-slot]').length;
  const text = document.body.innerText.replace(/\s+/g, ' ').slice(0, 600);
  const stored = JSON.stringify(progress());
  const rects = [...document.querySelectorAll('[data-index]')].slice(0, 5).map((el) => {
    const r = el.getBoundingClientRect();
    return `${el.getAttribute('data-index') ?? '?'}:${Math.round(r.top)}-${Math.round(r.bottom)}`;
  }).join(',');
  return `active=[${active.join(',')}] slots=${slots} h=${window.innerHeight} y=${Math.round(window.scrollY)} rects=[${rects}] stored=${stored} text="${text}" errors=[${pageErrors.join(' | ')}]`;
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

/** axe-core over the rendered page: a violation fails the run with its id and node count. */
async function runAxe(): Promise<Result<string, string>> {
  try {
    const results = await axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    });
    if (results.violations.length === 0) return ok(`axe clean (${results.passes.length} rules passed)`);
    const list = results.violations.map((v) => {
      const nodes = v.nodes.slice(0, 8).map((n) => `${n.target.join(' ')} :: ${n.failureSummary ?? ''}`).join(' | ');
      return `${v.id} [${v.impact ?? 'n/a'}] ×${v.nodes.length}: ${nodes}`;
    }).join('\n');
    return err(`axe violations:\n${list}`);
  } catch (error: unknown) {
    return err(`axe failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/** First visit: pass section 0's checkpoint, then reload once the progress is written. */
async function passCheckpoint(): Promise<Result<string, string>> {
  const checkpoint = ch01.sections[0]?.checkpoint;
  if (checkpoint === undefined) return err('ch01 section 0 has no compiled checkpoint');
  const trace: string[] = [`start:${activeSectionStored() ?? '?'}`];
  const activeTrace: string[] = [];
  const observer = new MutationObserver(() => {
    const active = [...document.querySelectorAll('[data-index]')]
      .filter((el) => el instanceof HTMLElement && el.getAttribute('data-active') === 'true')
      .map((el) => el.getAttribute('data-index') ?? '?')
      .join(',');
    activeTrace.push(`${active}@${Math.round(window.scrollY)}`);
  });
  observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-active'] });

  const confirm = await waitFor('the checkpoint confirmation', () => buttonWithText('Got it, show the question'));
  if (!confirm.ok) return err(`${confirm.error} (${diagnostics()})`);
  confirm.value.click();
  trace.push(`confirm:${activeSectionStored() ?? '?'}`);

  const answers = await waitFor('the checkpoint answers', () => {
    const shown = answerButtons();
    return shown.length === checkpoint.answers.length ? shown : undefined;
  });
  if (!answers.ok) return err(`${answers.error} (${diagnostics()})`);
  const focusedCard = await waitFor('focus on the checkpoint card', () => {
    const active = document.activeElement;
    return active instanceof HTMLElement && active.hasAttribute('data-checkpoint-slot') ? active : undefined;
  });
  if (!focusedCard.ok) return err(`${focusedCard.error} (${diagnostics()})`);

  // One wrong attempt first: the card must stay, explain, and offer replay / review.
  const wrongIndex = (checkpoint.correct + 1) % checkpoint.answers.length;
  const wrong = answers.value[wrongIndex];
  if (wrong === undefined) return err(`no answer button at index ${wrongIndex}`);
  wrong.click();
  trace.push(`wrong:${activeSectionStored() ?? '?'}`);
  const feedback = await waitFor('the feedback card', () => slotButtonWithText('Replay'));
  if (!feedback.ok) return err(`${feedback.error} (${diagnostics()})`);
  const focusedFeedback = await waitFor('focus on the feedback heading', () => focusedText().includes('That answer is not right') ? true : undefined);
  if (!focusedFeedback.ok) return err(`${focusedFeedback.error} (${diagnostics()})`);
  feedback.value.click();
  trace.push(`replay:${activeSectionStored() ?? '?'}`);

  const confirmAgain = await waitFor('the confirmation after replay', () => buttonWithText('Got it, show the question'));
  if (!confirmAgain.ok) return err(`${confirmAgain.error} (${diagnostics()})`);
  confirmAgain.value.click();
  trace.push(`confirm2:${activeSectionStored() ?? '?'}`);
  const answersAgain = await waitFor('the checkpoint answers after replay', () => {
    const shown = answerButtons();
    return shown.length === checkpoint.answers.length ? shown : undefined;
  });
  if (!answersAgain.ok) return err(`${answersAgain.error} (${diagnostics()})`);
  const answer = answersAgain.value[checkpoint.correct];
  if (answer === undefined) return err(`no answer button at index ${checkpoint.correct}`);
  answer.click();

  const marked = await waitFor('the section ✓ mark', () => passedMark(0));
  if (!marked.ok) return err(`${marked.error} (${diagnostics()})`);
  trace.push(`passed:${activeSectionStored() ?? '?'}`);

  const saved = await waitFor('the persisted active section', () => activeSectionStored() === 1 ? 1 : undefined);
  if (!saved.ok) return err(`${saved.error}; trace=${trace.join(' → ')}; activeTrace=${activeTrace.join(' → ')} (${diagnostics()})`);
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

  // Offline reading: the page is controlled, the shell is cached, and the visited chapter chunk is cached.
  const controlled = await waitFor('the service worker controlling the page', () => navigator.serviceWorker.controller !== null ? true : undefined);
  if (!controlled.ok) return err(`${controlled.error} (${diagnostics()})`);
  const shell = await caches.match('/index.html');
  if (shell === undefined) return err('the offline shell is not cached');
  const chapterAsset = performance.getEntriesByType('resource')
    .map((entry) => entry.name)
    .find((name) => /\/assets\/ch01-[^/]+\.js$/.test(name));
  if (chapterAsset === undefined) return err('the ch01 chunk is missing from the resource timeline');
  const chapterCached = await caches.match(chapterAsset);
  if (chapterCached === undefined) return err('the visited chapter chunk is not cached');
  return ok('checkpoint pass, active section and offline shell survived a reload');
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
    const a11y = await runAxe();
    if (!a11y.ok) { await send({ ok: false, stage: 'a11y', detail: a11y.error }); return; }
    const result = await passCheckpoint();
    // On success the page is reloading; the second run reports.
    if (!result.ok) await send({ ok: false, stage: 'pass', detail: result.error });
  } catch (error: unknown) {
    await send({ ok: false, stage: stage ?? 'pass', detail: error instanceof Error ? error.message : String(error) });
  }
}

if (new URLSearchParams(window.location.search).get('e2e') === '1') void main();
