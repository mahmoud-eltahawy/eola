import { describe, expect, test } from 'bun:test';
import { createMathRenderer, fmtInline, fmtMarkdown } from './markdown';

const render = (raw: string): string => {
  const r = fmtMarkdown(raw, createMathRenderer());
  if (!r.ok) throw new Error(r.error); // oxlint-disable-line project/no-throw -- test assertion
  return r.value;
};
const renderInline = (raw: string): string => {
  const r = fmtInline(raw, createMathRenderer());
  if (!r.ok) throw new Error(r.error); // oxlint-disable-line project/no-throw -- test assertion
  return r.value;
};
const ok = (raw: string): boolean => fmtMarkdown(raw, createMathRenderer()).ok;

describe('markdown', () => {
  test('markdown is rendered, then {{terms}} are expanded', () => {
    const out = render('**bold** and a term {{vector}}');
    expect(out).toContain('<strong>bold</strong>');
    expect(out).toContain('>vector</span>');
  });
  test('inline math: $...$ and $`...`$', () => {
    expect(render('The matrix $\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$')).toContain('<svg');
    expect(renderInline('$`a_b`$')).toContain('<svg');
  });
  test('display math: $$...$$ and ```math fences', () => {
    expect(render('$$\na^2 + b^2\n$$')).toContain('display="true"');
    expect(render('```math\na^2 + b^2\n```')).toContain('display="true"');
  });
  test('a square matrix renders every cell', () => {
    const out = render('$\\begin{pmatrix} a & b & c \\\\ d & e & f \\\\ g & h & i \\end{pmatrix}$');
    expect(out.match(/data-mml-node="mtd"/g)?.length).toBe(9);
  });
  test('textbook macros are predefined', () => {
    expect(ok('$\\R^n$')).toBe(true);
    expect(ok('$\\span(v_1, v_2)$')).toBe(true);
  });
  test('dollar signs inside code spans and plain prose stay literal', () => {
    expect(render('`$x$`')).toContain('<code>$x$</code>');
    expect(render('costs 5$ and 10$')).not.toContain('MathJax');
  });
  test('malformed TeX is an error, not garbage', () => {
    expect(ok('$\\frac{1}$')).toBe(false);
    expect(fmtInline('$\\nope{x}$', createMathRenderer()).ok).toBe(false);
  });
  test('GitHub alerts become styled boxes', () => {
    expect(render('> [!TIP]\n> A helpful note')).toContain('class="tip"');
    expect(render('> [!WARNING]\n> Watch out')).toContain('class="warn"');
  });
  test('inline formatting has no wrapping paragraph', () => {
    expect(renderInline('plain **bold**')).toBe('plain <strong>bold</strong>');
  });
});
