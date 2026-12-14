import { isTermKey, TERMS, type TermKey } from './terms';

declare const htmlBrand: unique symbol;
/** Markup produced by the formatters below from authored (trusted) content; the only thing allowed in `innerHTML`. */
export type Html = string & { readonly [htmlBrand]: true };
// eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- the single place that mints `Html`
const mint = (s: string): Html => s as Html;

const EN_CLASS = 'ms-[.3em] font-serif text-[.74em] font-normal text-muted [direction:ltr] [unicode-bidi:isolate]';
const MX_CLASS = 'relative mx-1.5 inline-grid grid-cols-[repeat(var(--c),auto)] gap-x-4 px-[13px] py-[3px] text-center align-middle font-mono leading-[1.55] text-gold [direction:ltr] before:absolute before:inset-y-0 before:left-0 before:w-[7px] before:border-2 before:border-r-0 before:border-current after:absolute after:inset-y-0 after:right-0 after:w-[7px] after:border-2 after:border-l-0 after:border-current';
const MX_EXPR_CLASS = 'inline-block font-mono text-gold [direction:ltr] [unicode-bidi:isolate]';

const TERM_RE = /\{\{(\w+)(?:\|([^}]+))?\}\}/g;

const termSpan = (key: TermKey, arabic: string | undefined): string => {
  const [ar, en] = TERMS[key];
  return `<span>${arabic ?? ar}<bdi lang="en" class="${EN_CLASS}">(${en})</bdi></span>`;
};

/** Term keys used in `raw` that are not in TERMS (checked by the test-suite). */
export function unknownTerms(raw: string): readonly string[] {
  return [...raw.matchAll(TERM_RE)].flatMap((m) => {
    const key = m[1];
    return key !== undefined && !isTermKey(key) ? [key] : [];
  });
}

function renderTerms(raw: string): string {
  return raw.replace(TERM_RE, (whole: string, key: string, ar: string | undefined) =>
    isTermKey(key) ? termSpan(key, ar) : whole);
}

const MX_RE = /\[([^[\]]*;[^[\]]*)\]/g;
const toMx = (inner: string): string => {
  const rows = inner.split(';').map((r) => r.trim().split(/\s+/));
  const cols = Math.max(...rows.map((r) => r.length));
  const cells = rows.flat().map((v) => `<i class="not-italic">${v.replace(/^-/, '\u2212')}</i>`).join('');
  return `<span class="${MX_CLASS}" style="--c:${cols}">${cells}</span>`;
};

/** `<code>[1; 2]</code>` / `[a b; c d]` -> bracketed column vector / matrix. */
function renderMath(raw: string): string {
  return raw.replace(/<code>([^<]*)<\/code>/g, (whole: string, code: string) =>
    new RegExp(MX_RE.source).test(code)
      ? `<span class="${MX_EXPR_CLASS}">${code.replace(MX_RE, (_m: string, inner: string) => toMx(inner))}</span>`
      : whole);
}

export const fmtTerms = (raw: string): Html => mint(renderTerms(raw));
export const fmtAll = (raw: string): Html => mint(renderMath(renderTerms(raw)));
export const termHtml = (key: TermKey): Html => mint(termSpan(key, undefined));
