import { describe, expect, test } from 'bun:test';
import { BASELINE } from '../tests/perf/baseline';
import { discoverScenes } from './scenes';
import { measureScenes, sceneRegressions } from './perf';

// Bundle budgets need a build (`bun run perf` after `bun run build`); draw cost and label
// allocations are measured here so `bun run check` catches per-frame regressions.
describe('scene performance', () => {
  test('draw cost and label allocations stay within budget', async () => {
    const measured = measureScenes(await discoverScenes());
    expect(sceneRegressions(BASELINE, measured)).toEqual([]);
  }, 120_000);
});
