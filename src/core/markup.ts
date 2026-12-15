import { isTermKey, TERMS, type TermKey } from './terms';

declare const htmlBrand: unique symbol;
/** Markup produced by the formatters from authored (trusted) content; the only thing allowed in `innerHTML`. */
export type Html = string & { readonly [htmlBrand]: true };
// eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- the single place that mints `Html`
export const mintHtml = (s: string): Html => s as Html;

/** A glossary term: the dotted underline is the only visual cue, the word itself is the label. */
const TERM_CLASS = 'border-b border-dotted border-muted/70';

const TERM_RE = /\{\{(\w+)(?:\|([^}]+))?\}\}/g;

const termSpan = (key: TermKey, alias: string | undefined): string =>
  `<span class="${TERM_CLASS}">${alias ?? TERMS[key]}</span>`;

/** Term keys used in `raw` that are not in TERMS (checked by the test-suite). */
export function unknownTerms(raw: string): readonly string[] {
  return [...raw.matchAll(TERM_RE)].flatMap((m) => {
    const key = m[1];
    return key !== undefined && !isTermKey(key) ? [key] : [];
  });
}

function renderTerms(raw: string): string {
  return raw.replace(TERM_RE, (whole: string, key: string, alias: string | undefined) =>
    isTermKey(key) ? termSpan(key, alias) : whole);
}

/** `{{key}}` / `{{key|alias}}` expanded in already-rendered HTML. */
export const expandTerms = (raw: string): string => renderTerms(raw);

export const fmtTerms = (raw: string): Html => mintHtml(renderTerms(raw));
export const termHtml = (key: TermKey): Html => mintHtml(termSpan(key, undefined));
