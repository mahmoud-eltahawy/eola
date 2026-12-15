/**
 * axe-core scan of the three real surfaces: a chapter page, the quiz dialog, and the overview.
 * Runs in Playwright Chromium against the preview server started by `scripts/a11y.sh`.
 */
import { chromium, type Page } from '@playwright/test';
import axe from 'axe-core';

const BASE = process.env['A11Y_BASE'] ?? 'http://127.0.0.1:4175';

interface Violation { readonly id: string; readonly impact: string | null; readonly nodes: number }
interface AxeLike {
  run: (context: Document) => Promise<{
    readonly violations: readonly {
      readonly id: string;
      readonly impact: string | null | undefined;
      readonly nodes: readonly unknown[];
    }[];
  }>;
}

async function scan(page: Page): Promise<readonly Violation[]> {
  await page.addScriptTag({ content: axe.source });
  // The callback is serialized into the page: everything it needs is defined inside it.
  return page.evaluate((): Promise<readonly Violation[]> => {
    const isAxe = (value: unknown): value is AxeLike => {
      if (typeof value !== 'object' || value === null) return false;
      const run: unknown = Reflect.get(value, 'run');
      return typeof run === 'function';
    };
    const candidate: unknown = Reflect.get(globalThis, 'axe');
    if (!isAxe(candidate)) return Promise.resolve([{ id: 'axe-missing', impact: 'critical', nodes: 1 }]);
    return candidate.run(document).then((results) =>
      results.violations.map((v) => ({ id: v.id, impact: v.impact ?? null, nodes: v.nodes.length })));
  });
}

function report(view: string, violations: readonly Violation[]): boolean {
  if (violations.length === 0) {
    console.log(`a11y ${view}: clean`);
    return true;
  }
  console.error(`a11y ${view}: ${violations.length} violation(s)`);
  for (const v of violations) console.error(`  ✗ ${v.id} [${v.impact ?? 'n/a'}] ×${v.nodes}`);
  return false;
}

async function main(): Promise<number> {
  const browser = await chromium.launch({ headless: true });
  let good = true;
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });

    await page.goto(`${BASE}/?chapter=ch01`);
    good = report('chapter', await scan(page)) && good;

    await page.getByRole('button', { name: 'Test your understanding' }).click();
    await page.getByRole('dialog').waitFor();
    good = report('quiz modal', await scan(page)) && good;

    await page.goto(`${BASE}/?overview=1`);
    good = report('overview', await scan(page)) && good;
  } catch (error: unknown) {
    console.error(`a11y: ${error instanceof Error ? error.message : String(error)}`);
    return 1;
  } finally {
    await browser.close();
  }
  return good ? 0 : 1;
}

process.exitCode = await main();
