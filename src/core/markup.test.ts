import { describe, expect, test } from 'bun:test';
import { fmtAll, termHtml, unknownTerms } from './markup';

describe('markup', () => {
  test('terms render Arabic with an English subtitle, and can be inflected', () => {
    expect(fmtAll('{{vector}}')).toContain('المتجه<bdi lang="en"');
    expect(fmtAll('{{vector}}')).toContain('>(Vector)</bdi>');
    expect(fmtAll('{{vector|المتجهات}}')).toContain('المتجهات<bdi');
    expect(termHtml('matrix')).toContain('Matrix');
  });
  test('column vectors and matrices become bracketed grids', () => {
    const v = fmtAll('<code>[3; -2]</code>');
    expect(v).toContain('--c:1');
    expect(v).toContain('>3</i><i class="not-italic">\u22122</i>');
    expect(fmtAll('<code>[a b; c d]</code>')).toContain('--c:2');
  });
  test('plain code and unknown keys are left alone / reported', () => {
    expect(fmtAll('<code>(a, c)</code>').toString()).toBe('<code>(a, c)</code>');
    expect(unknownTerms('{{vector}} {{nope}}')).toEqual(['nope']);
  });
});
