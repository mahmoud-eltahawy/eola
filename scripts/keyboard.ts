/**
 * True keyboard-only completion: drive the built app with Playwright using only Tab and Enter.
 * The preview server is started by `scripts/keyboard.sh`; reduced motion skips the animation.
 */
import { chromium, type Page } from '@playwright/test';
import { err, ok, type Result } from '~/core/result';

const URL = process.env['KEYBOARD_URL'] ?? 'http://127.0.0.1:4174/?chapter=ch01';

const activeText = (page: Page): Promise<string> =>
  page.evaluate(() => {
    const el = document.activeElement;
    return el instanceof HTMLElement ? el.textContent : '';
  });

async function tabTo(page: Page, match: (text: string) => boolean, what: string, max = 160): Promise<Result<void, string>> {
  for (let i = 0; i < max; i += 1) {
    await page.keyboard.press('Tab');
    if (match(await activeText(page))) return ok(undefined);
  }
  return err(`timed out tabbing to ${what}`);
}

async function main(): Promise<number> {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(URL);

    const confirm = await tabTo(page, (text) => text.includes('Got it, show the question'), 'the confirmation');
    if (!confirm.ok) {
      console.error(`keyboard: ${confirm.error}`);
      return 1;
    }
    await page.keyboard.press('Enter');

    await page.waitForFunction(() => document.activeElement?.hasAttribute('data-checkpoint-slot') === true);
    await page.keyboard.press('Tab'); // first answer
    await page.keyboard.press('Tab'); // second answer: the correct one for ch01 section 0
    const answer = (await activeText(page)).trim();
    if (answer !== '1') {
      console.error(`keyboard: expected the second answer ("1"), focused "${answer}"`);
      return 1;
    }
    await page.keyboard.press('Enter');

    const passed = await page.waitForFunction(() => {
      const heading = document.querySelector('[data-index="0"] h2');
      const next = document.querySelector('[data-index="1"]');
      return heading instanceof HTMLElement && heading.textContent.includes('✓')
        && next instanceof HTMLElement && next.getAttribute('data-active') === 'true';
    }, undefined, { timeout: 20_000 }).then(() => true).catch(() => false);
    if (!passed) {
      console.error('keyboard: the checkpoint did not pass or the next section did not activate');
      return 1;
    }
    console.log('keyboard: checkpoint passed with Tab/Enter only');
    return 0;
  } catch (error: unknown) {
    console.error(`keyboard: ${error instanceof Error ? error.message : String(error)}`);
    return 1;
  } finally {
    await browser.close();
  }
}

process.exitCode = await main();
