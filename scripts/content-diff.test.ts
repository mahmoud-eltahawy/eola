import { describe, expect, test } from 'bun:test';
import ch01 from '../src/content/ch01/compiled';
import { commonLines, lineDelta, summarizeDelta } from './content-diff';

describe('content diff summary', () => {
  test('common line count is order-preserving', () => {
    expect(commonLines(['a', 'b', 'c'], ['a', 'c'])).toBe(2);
    expect(commonLines([], ['x'])).toBe(0);
    expect(commonLines(['x'], [])).toBe(0);
  });

  test('line delta counts additions and removals', () => {
    expect(lineDelta('a\nb', 'a\nc\nd')).toEqual({ added: 2, removed: 1 });
    expect(lineDelta('a', 'a')).toEqual({ added: 0, removed: 0 });
  });

  test('structural summary names the changed parts', () => {
    const fresh = { ...ch01, title: `${ch01.title} (جديد)`, sections: ch01.sections.slice(0, 2) };
    const summary = summarizeDelta(ch01, fresh);
    expect(summary).toContain('title changed');
    expect(summary.some((s) => s.startsWith('sections'))).toBe(true);
    expect(summarizeDelta(ch01, ch01)).toEqual([]);
  });
});
