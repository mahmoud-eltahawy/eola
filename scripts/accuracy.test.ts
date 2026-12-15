import { describe, expect, test } from 'bun:test';
import { auditContent } from './accuracy';

// Structural content checks: every section has its scene and checkpoint, scene ids/durations and
// control ranges are coherent, and no quiz has duplicate answers or a degenerate key position.
describe('content accuracy', () => {
  test('structural checks pass', async () => {
    const { problems } = await auditContent();
    expect(problems).toEqual([]);
  }, 60_000);
});
