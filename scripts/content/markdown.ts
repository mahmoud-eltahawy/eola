import { marked, type RendererThis, type Token, type TokenizerAndRendererExtension, type TokenizerThis, type Tokens } from 'marked';
import { mathjax } from 'mathjax-full/js/mathjax.js';
import { AssistiveMmlHandler } from 'mathjax-full/js/a11y/assistive-mml.js';
import type { LiteDocument } from 'mathjax-full/js/adaptors/lite/Document.js';
import { LiteElement } from 'mathjax-full/js/adaptors/lite/Element.js';
import type { LiteText } from 'mathjax-full/js/adaptors/lite/Text.js';
import { liteAdaptor } from 'mathjax-full/js/adaptors/liteAdaptor.js';
import { RegisterHTMLHandler } from 'mathjax-full/js/handlers/html.js';
import { AllPackages } from 'mathjax-full/js/input/tex/AllPackages.js';
import { TeX } from 'mathjax-full/js/input/tex.js';
import { SVG } from 'mathjax-full/js/output/svg.js';
import { expandTerms, mintHtml, type Html } from '~/core/markup';
import { err, ok, type Result } from '~/core/result';

/**
 * Compile-time markdown (GFM, as GitHub renders it) with LaTeX math, then the project's `{{term}}`
 * expansion. Compiled by the content CLI: markdown and the math engine never reach the app bundle.
 */

/** Textbook shorthands available in every expression (macro names are written without the backslash). */
const MACROS: Readonly<Record<string, string>> = {
  R: '\\mathbb{R}',
  N: '\\mathbb{N}',
  Z: '\\mathbb{Z}',
  Q: '\\mathbb{Q}',
  C: '\\mathbb{C}',
  span: '\\operatorname{span}',
  rank: '\\operatorname{rank}',
  nullspace: '\\operatorname{null}',
  colspace: '\\operatorname{col}',
  rowspace: '\\operatorname{row}',
  proj: '\\operatorname{proj}',
};

/** GitHub's TeX surface minus the packages that hide errors or allow raw HTML / extension loading. */
const PACKAGES: readonly string[] =
  AllPackages.filter((p) => !['noundefined', 'noerrors', 'html', 'require'].includes(p));

const adaptor = liteAdaptor();
// Assistive MML keeps the visual SVG aria-hidden and puts a real MathML tree (visually hidden)
// next to it, which is what screen readers can actually read.
AssistiveMmlHandler(RegisterHTMLHandler(adaptor));

/** One MathJax document per chapter, so the SVG font cache only holds glyphs that chapter uses. */
export interface MathRenderer {
  /** SVG for `tex` ('' after a failure; see `failure`). */
  readonly render: (tex: string, display: boolean) => string;
  /** Hidden `<svg>` block that must be in the DOM for the formulas' `<use>` glyphs to resolve. */
  readonly fontCache: () => string;
  readonly failure: () => string | undefined;
}

export function createMathRenderer(): MathRenderer {
  const tex = new TeX<LiteElement, LiteText, LiteDocument>({ packages: { '[+]': PACKAGES }, macros: { ...MACROS } });
  const svg = new SVG<LiteElement, LiteText, LiteDocument>({ fontCache: 'global' });
  const doc = mathjax.document('', { InputJax: tex, OutputJax: svg });
  let failure: string | undefined;
  return {
    render: (source, display) => {
      if (failure !== undefined) return '';
      // MathJax's document() is typed with `any`; contain it as `unknown` and narrow with the real class.
      const node: unknown = doc.convert(source, { display });
      const html = node instanceof LiteElement ? adaptor.outerHTML(node) : '';
      const bad = /data-mml-node="merror" data-mjx-error="([^"]*)"/.exec(html);
      if (bad !== null) {
        failure = bad[1] ?? 'invalid math';
        return '';
      }
      return html;
    },
    fontCache: () => `<svg id="MJX-SVG-global-cache" style="display: none">${adaptor.outerHTML(svg.fontCache.getCache())}</svg>`,
    failure: () => failure,
  };
}

// ---- math tokens: $...$, $`...`$, $$...$$ and ```math fences ------------------------------------

interface MathToken extends Tokens.Generic {
  readonly type: 'math';
  readonly text: string;
  readonly display: boolean;
}

const isMathToken = (t: Tokens.Generic): t is MathToken =>
  t.type === 'math' && typeof t['text'] === 'string' && typeof t['display'] === 'boolean';

/** `$...$` on one line: no space next to the delimiters, closing `$` not followed by a digit. */
function inlineMathText(src: string): string | undefined {
  if (!src.startsWith('$') || src.startsWith('$$')) return undefined;
  const first = src[1];
  if (first === undefined || /\s/.test(first)) return undefined;
  for (let i = 1; i < src.length; i++) {
    const ch = src[i];
    if (ch === undefined) return undefined;
    if (ch === '\\') { i += 1; continue; }
    if (ch === '\n') return undefined;
    if (ch !== '$') continue;
    const prev = src[i - 1];
    const next = src[i + 1];
    if (i > 1 && prev !== undefined && !/\s/.test(prev) && (next === undefined || !/\d/.test(next))) {
      return src.slice(1, i);
    }
    return undefined;
  }
  return undefined;
}

function inlineMath(this: TokenizerThis, src: string): Tokens.Generic | undefined {
  const backtick = /^\$`([^`\n]+)`\$/.exec(src);
  const backtickText = backtick?.[1];
  if (backtick !== null && backtickText !== undefined) {
    return { type: 'math', raw: backtick[0], text: backtickText, display: false };
  }
  const text = inlineMathText(src);
  return text === undefined ? undefined : { type: 'math', raw: src.slice(0, text.length + 2), text, display: false };
}

/** Make the text tokenizer stop before the next `$`, so the inline tokenizer gets a chance at it. */
function mathStart(this: TokenizerThis, src: string): number | undefined {
  const i = src.indexOf('$');
  return i < 0 ? undefined : i;
}

interface MathSource { readonly raw: string; readonly text: string }

function displayMathSource(src: string): MathSource | undefined {
  const multiline = /^\$\$[ \t]*\n([\s\S]*?)\n\$\$[ \t]*(?:\n|$)/.exec(src);
  if (multiline !== null) {
    const text = multiline[1];
    if (text !== undefined && text.trim() !== '') return { raw: multiline[0], text };
  }
  const single = /^\$\$[ \t]*([^\n]+?)[ \t]*\$\$[ \t]*(?:\n|$)/.exec(src);
  const text = single?.[1];
  return single === null || text === undefined ? undefined : { raw: single[0], text };
}

function fencedMathSource(src: string): MathSource | undefined {
  const m = /^ {0,3}```math[ \t]*\n([\s\S]*?)\n {0,3}```[ \t]*(?:\n|$)/.exec(src);
  const text = m?.[1];
  return m === null || text === undefined ? undefined : { raw: m[0], text };
}

function blockMath(this: TokenizerThis, src: string): Tokens.Generic | undefined {
  const found = displayMathSource(src) ?? fencedMathSource(src);
  return found === undefined ? undefined : { type: 'math', raw: found.raw, text: found.text, display: true };
}

/** The renderer shared by every parse in this process (parses are synchronous). */
let currentMath: MathRenderer | undefined;

function renderMathToken(this: RendererThis, token: Tokens.Generic): string | false {
  if (!isMathToken(token) || currentMath === undefined) return false;
  const out = currentMath.render(token.text, token.display);
  return token.display ? `<div class="math-display">${out}</div>` : `<span class="math-inline">${out}</span>`;
}

// ---- GitHub alerts: > [!TIP] / > [!NOTE] / > [!WARNING] ... -------------------------------------

type AlertKind = 'tip' | 'note' | 'warn' | 'think' | 'graphics';

interface AlertToken extends Tokens.Generic {
  readonly type: 'alert';
  readonly kind: AlertKind;
  readonly tokens: Token[];
}

const isAlertToken = (t: Tokens.Generic): t is AlertToken =>
  t.type === 'alert' &&
  (t['kind'] === 'tip' || t['kind'] === 'note' || t['kind'] === 'warn' || t['kind'] === 'think' || t['kind'] === 'graphics') &&
  Array.isArray(t.tokens);

const ALERT_HEAD = /^ {0,3}> ?\[!(TIP|NOTE|IMPORTANT|WARNING|CAUTION|THINK|GRAPHICS)\][ \t]*(.*)$/;

const alertKind = (label: string): AlertKind => {
  switch (label) {
    case 'TIP': return 'tip';
    case 'NOTE': return 'note';
    case 'THINK': return 'think';
    case 'GRAPHICS': return 'graphics';
    default: return 'warn';
  }
};

function alertToken(this: TokenizerThis, src: string): Tokens.Generic | undefined {
  const lines = src.split('\n');
  const first = lines[0];
  if (first === undefined) return undefined;
  const m = ALERT_HEAD.exec(first);
  if (m === null) return undefined;
  const label = m[1];
  if (label === undefined) return undefined;
  const rest = m[2] ?? '';
  let end = 1;
  while (end < lines.length && /^ {0,3}>/.test(lines[end] ?? '')) end++;
  const quoted = lines.slice(1, end).map((l) => l.replace(/^ {0,3}> ?/, ''));
  const inner = (rest === '' ? quoted : [rest, ...quoted]).join('\n');
  const raw = lines.slice(0, end).join('\n') + (end < lines.length ? '\n' : '');
  return { type: 'alert', raw, kind: alertKind(label), tokens: this.lexer.blockTokens(inner) };
}

function renderAlert(this: RendererThis, token: Tokens.Generic): string | false {
  if (!isAlertToken(token)) return false;
  return `<div class="${token.kind}">${this.parser.parse(token.tokens)}</div>`;
}

// ---- the shared instance -----------------------------------------------------------------------

const EXTENSIONS: readonly TokenizerAndRendererExtension[] = [
  { name: 'math', level: 'inline', start: mathStart, tokenizer: inlineMath, renderer: renderMathToken },
  { name: 'math', level: 'block', tokenizer: blockMath, renderer: renderMathToken },
  { name: 'alert', level: 'block', tokenizer: alertToken, renderer: renderAlert },
];

marked.use({ gfm: true, extensions: [...EXTENSIONS] });

function format(raw: string, parse: (md: string) => string, math: MathRenderer): Result<Html, string> {
  currentMath = math;
  const html = parse(raw);
  const failure = math.failure();
  currentMath = undefined;
  return failure === undefined ? ok(mintHtml(expandTerms(html))) : err(`invalid math: ${failure}`);
}

/** Block markdown -> trusted HTML (paragraphs, lists, math, alerts, …). */
export const fmtMarkdown = (raw: string, math: MathRenderer): Result<Html, string> =>
  format(raw, (md) => marked.parse(md, { async: false, gfm: true }), math);

/** Inline markdown -> trusted HTML (no wrapping `<p>`; for titles, questions and answers). */
export const fmtInline = (raw: string, math: MathRenderer): Result<Html, string> =>
  format(raw, (md) => marked.parseInline(md, { async: false, gfm: true }), math);
