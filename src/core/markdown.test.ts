import { describe, expect, test } from 'bun:test';
import { fmtInline, fmtMarkdown } from './markdown';

const html = (raw: string): string => {
  const r = fmtMarkdown(raw);
  if (!r.ok) throw new Error(r.error); // oxlint-disable-line project/no-throw -- test assertion
  return r.value;
};
const inline = (raw: string): string => {
  const r = fmtInline(raw);
  if (!r.ok) throw new Error(r.error); // oxlint-disable-line project/no-throw -- test assertion
  return r.value;
};

describe('markdown', () => {
  test('markdown is rendered, then {{terms}} are expanded', () => {
    const out = html('**قوة** وكلمة {{vector}}');
    expect(out).toContain('<strong>قوة</strong>');
    expect(out).toContain('المتجه<bdi');
  });
  test('inline math: $...$ and $`...`$', () => {
    expect(html('المصفوفة $\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$')).toContain('class="katex"');
    expect(html('$`a_b`$')).toContain('class="katex"');
  });
  test('display math: $$...$$ and ```math fences', () => {
    expect(html('$$\na^2 + b^2\n$$')).toContain('katex-display');
    expect(html('```math\na^2 + b^2\n```')).toContain('katex-display');
  });
  test('a square matrix renders every cell', () => {
    const out = html('$\\begin{pmatrix} a & b & c \\\\ d & e & f \\\\ g & h & i \\end{pmatrix}$');
    expect(out.match(/<mtd/g)?.length).toBe(9);
  });
  test('dollar signs inside code spans and plain prose stay literal', () => {
    expect(html('`$x$`')).toContain('<code>$x$</code>');
    expect(html('تكلف 5$ و 10$')).not.toContain('katex');
  });
  test('malformed TeX is an error, not garbage', () => {
    expect(fmtMarkdown('$\\frac{1}$').ok).toBe(false);
    expect(fmtInline('$\\nope{x}$').ok).toBe(false);
  });
  test('GitHub alerts become styled boxes', () => {
    expect(html('> [!TIP]\n> نص الفائدة')).toContain('class="tip"');
    expect(html('> [!WARNING]\n> انتبه')).toContain('class="warn"');
  });
  test('inline formatting has no wrapping paragraph', () => {
    expect(inline('نص **قوي**')).toBe('نص <strong>قوي</strong>');
  });
});
