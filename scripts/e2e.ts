import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { tryAsync } from '~/core/result';
import { ROOT } from './scenes';

/**
 * Reload e2e: serve the built app, inject `scripts/e2e/driver.ts` into its page, drive one
 * checkpoint pass in headless Firefox, reload, and require the pass and the active section to be
 * restored from localStorage. Needs `bun run build` first and firefox on PATH (like the visual
 * suite); no browser driver or extra dependency is involved.
 */

const DIST = join(ROOT, 'dist');
const DRIVER = join(ROOT, 'scripts/e2e/driver.ts');
const TIMEOUT_MS = 120_000;

interface Report {
  readonly ok: boolean;
  readonly stage: string;
  readonly detail: string;
}

/** Validate the driver's JSON report field by field (it crosses a process boundary). */
function parseReport(text: string): Report | undefined {
  try {
    const value: unknown = JSON.parse(text);
    if (typeof value !== 'object' || value === null) return undefined;
    if (!('ok' in value && 'stage' in value && 'detail' in value)) return undefined;
    if (typeof value.ok !== 'boolean' || typeof value.stage !== 'string' || typeof value.detail !== 'string') return undefined;
    return { ok: value.ok, stage: value.stage, detail: value.detail };
  } catch {
    return undefined;
  }
}

async function main(): Promise<void> {
  if (!existsSync(join(DIST, 'index.html'))) {
    console.error('e2e: dist/index.html is missing; run `bun run build` first');
    process.exitCode = 1;
    return;
  }
  const firefox = Bun.which('firefox');
  if (firefox === null) {
    console.error('e2e: firefox is not on PATH');
    process.exitCode = 1;
    return;
  }

  const work = mkdtempSync(join(tmpdir(), 'la-e2e-'));
  const built = await tryAsync(() => Bun.build({
    entrypoints: [DRIVER],
    outdir: work,
    target: 'browser',
    naming: 'driver.js',
  }));
  if (!built.ok) {
    console.error(`e2e: driver bundle failed: ${built.error}`);
    process.exitCode = 1;
    return;
  }
  if (!built.value.success) {
    console.error(`e2e: driver bundle failed:\n${built.value.logs.map((log) => log.message).join('\n')}`);
    process.exitCode = 1;
    return;
  }

  let resolveReport: ((report: Report) => void) | undefined;
  const reported = new Promise<Report>((resolve) => { resolveReport = resolve; });

  const server = Bun.serve({
    port: 0,
    async fetch(req): Promise<Response> {
      const url = new URL(req.url);
      if (url.pathname === '/__e2e/report' && req.method === 'POST') {
        const report = parseReport(await req.text());
        if (report === undefined) return new Response('invalid report', { status: 400 });
        resolveReport?.(report);
        return new Response('ok');
      }
      if (url.pathname === '/__e2e.js') {
        return new Response(Bun.file(join(work, 'driver.js')), {
          headers: { 'content-type': 'text/javascript; charset=utf-8' },
        });
      }
      const path = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
      if (path.includes('..')) return new Response('not found', { status: 404 });
      if (path === 'index.html') {
        const html = readFileSync(join(DIST, 'index.html'), 'utf8')
          .replace('</body>', '<script type="module" src="/__e2e.js"></script></body>');
        return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } });
      }
      const file = Bun.file(join(DIST, path));
      if (!(await file.exists())) return new Response('not found', { status: 404 });
      return new Response(file);
    },
  });

  const profile = mkdtempSync(join(tmpdir(), 'la-e2e-firefox-'));
  // Reduced motion skips every animation to its final frame, so the checkpoint is offered at once.
  writeFileSync(join(profile, 'user.js'), 'user_pref("ui.prefersReducedMotion", 1);\n');
  const windowSize = process.env['E2E_WINDOW'] ?? '1280,900';
  const browser = Bun.spawn([
    firefox, '--headless', '--no-remote', '--profile', profile, `--window-size=${windowSize}`,
    `http://127.0.0.1:${server.port}/?chapter=ch01&e2e=1`,
  ], { stdout: 'ignore', stderr: 'ignore' });

  const timeout = Bun.sleep(TIMEOUT_MS).then((): undefined => undefined);
  const report = await Promise.race([reported, timeout]);

  browser.kill();
  await browser.exited;
  await server.stop(true);
  // The Firefox profile and the bundled driver are ~100 MB each run: do not fill /tmp.
  rmSync(profile, { recursive: true, force: true });
  rmSync(work, { recursive: true, force: true });

  if (report === undefined) {
    console.error(`e2e: no report from the browser within ${TIMEOUT_MS / 1000}s`);
    process.exitCode = 1;
    return;
  }
  if (!report.ok) {
    console.error(`e2e: FAILED (${report.stage}) — ${report.detail}`);
    process.exitCode = 1;
    return;
  }
  console.log(`e2e: passed (${report.stage}) — ${report.detail}`);
}

if (import.meta.main) await main();
