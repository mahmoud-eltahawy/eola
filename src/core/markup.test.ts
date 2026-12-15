import { describe, expect, test } from 'bun:test';
import { fmtTerms, termHtml, unknownTerms } from './markup';

describe('markup', () => {
  test('terms render as their canonical English word, with an optional alias', () => {
    expect(fmtTerms('{{vector}}')).toContain('>vector</span>');
    expect(fmtTerms('{{vector|vectors}}')).toContain('>vectors</span>');
    expect(termHtml('matrix')).toContain('>matrix</span>');
  });
  test('unknown keys are left alone / reported', () => {
    expect(fmtTerms('{{nope}}').toString()).toBe('{{nope}}');
    expect(unknownTerms('{{vector}} {{nope}}')).toEqual(['nope']);
  });
});
