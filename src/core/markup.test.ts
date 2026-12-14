import { describe, expect, test } from 'bun:test';
import { fmtTerms, termHtml, unknownTerms } from './markup';

describe('markup', () => {
  test('terms render Arabic with an English subtitle, and can be inflected', () => {
    expect(fmtTerms('{{vector}}')).toContain('المتجه<bdi lang="en"');
    expect(fmtTerms('{{vector}}')).toContain('>(Vector)</bdi>');
    expect(fmtTerms('{{vector|المتجهات}}')).toContain('المتجهات<bdi');
    expect(termHtml('matrix')).toContain('Matrix');
  });
  test('unknown keys are left alone / reported', () => {
    expect(fmtTerms('{{nope}}').toString()).toBe('{{nope}}');
    expect(unknownTerms('{{vector}} {{nope}}')).toEqual(['nope']);
  });
});
