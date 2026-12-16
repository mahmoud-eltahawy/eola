/**
 * Course navigation behaviour: the overview hides the chapter strip, and recommendations
 * appear only when their trigger is met. Runs in Playwright Chromium against `scripts/courses.sh`.
 */
import { chromium, type Page } from '@playwright/test';
import { SCHEMA_VERSION, STORAGE_KEY } from '~/app/persistence';
import { COURSES } from '~/content/courses';
import { CURRICULUM } from '~/content/curriculum';

const BASE = process.env['COURSES_BASE'] ?? 'http://127.0.0.1:4177';

/** A stored progress value with every checkpoint of the given courses passed. */
function storedProgress(courses: readonly string[]): string {
  const checkpoints: Record<string, true> = {};
  for (const chapter of CURRICULUM) {
    if (!courses.includes(chapter.course)) continue;
    for (let i = 0; i < chapter.sections; i += 1) checkpoints[`${chapter.id}:${i}`] = true;
  }
  return JSON.stringify({
    version: SCHEMA_VERSION,
    checkpoints,
    sections: {},
    sliders: {},
    quizzes: {},
    attempts: {},
  });
}

async function seed(page: Page, stored: string | undefined): Promise<void> {
  if (stored === undefined) return;
  await page.addInitScript(([key, value]: readonly [string, string]) => {
    localStorage.setItem(key, value);
  }, [STORAGE_KEY, stored] as const);
}

async function open(page: Page, path: string): Promise<boolean> {
  const response = await page.goto(`${BASE}${path}`);
  if (response === null || !response.ok()) {
    console.error(`courses: ${path} did not load`);
    return false;
  }
  await page.locator('main').waitFor();
  return true;
}

const viewport = { width: 1280, height: 900 } as const;

async function main(): Promise<number> {
  const browser = await chromium.launch({ headless: true });
  const failures: string[] = [];
  const check = (name: string, ok: boolean): void => {
    console.log(`${ok ? '✓' : '✗'} ${name}`);
    if (!ok) failures.push(name);
  };
  try {
    const plain = await browser.newPage({ viewport, reducedMotion: 'reduce' });
    if (await open(plain, '/?overview=1')) {
      check('overview hides the chapter strip', await plain.locator('nav.episodes').count() === 0);
      check('one card per course', await plain.locator('[data-course-card]').count() === COURSES.length);
      check('one thumbnail per course', await plain.locator('[data-course-card] img').count() === COURSES.length);
      check('no recommendation without completion', await plain.locator('[data-course-recommendation]').count() === 0);
    } else failures.push('overview did not load');
    await plain.close();

    const partial = await browser.newPage({ viewport, reducedMotion: 'reduce' });
    await seed(partial, storedProgress(['core']));
    if (await open(partial, '/?overview=1')) {
      const box = partial.locator('#course-core [data-course-recommendation]');
      check('completed core course recommends graphics', await box.count() === 1);
      check('the recommendation starts ch17', await box.locator('a').first().getAttribute('href') === '?chapter=ch17');
    }
    await partial.close();

    const some = await browser.newPage({ viewport, reducedMotion: 'reduce' });
    await seed(some, storedProgress(['ch01']));
    if (await open(some, '/?overview=1')) {
      check('partial progress shows no recommendation', await some.locator('[data-course-recommendation]').count() === 0);
    }
    await some.close();

    const last = await browser.newPage({ viewport, reducedMotion: 'reduce' });
    await seed(last, storedProgress(['core']));
    if (await open(last, '/?chapter=ch16')) {
      await last.locator('article').waitFor();
      const aside = last.locator('[data-course-recommendation]');
      check('last core chapter recommends the next course', await aside.count() === 1);
      check('the last-chapter recommendation starts ch17', await aside.locator('a').first().getAttribute('href') === '?chapter=ch17');
    }
    await last.close();

    const chapter = await browser.newPage({ viewport, reducedMotion: 'reduce' });
    if (await open(chapter, '/?chapter=ch01')) {
      await chapter.locator('nav.episodes').waitFor();
      check('chapter pages keep the chapter strip', await chapter.locator('nav.episodes').count() === 1);
    }
    await chapter.close();
  } catch (error: unknown) {
    console.error(`courses: ${error instanceof Error ? error.message : String(error)}`);
    return 1;
  } finally {
    await browser.close();
  }
  if (failures.length > 0) {
    console.error(`courses: ${failures.length} check(s) failed`);
    return 1;
  }
  console.log('courses: all checks passed');
  return 0;
}

process.exitCode = await main();
