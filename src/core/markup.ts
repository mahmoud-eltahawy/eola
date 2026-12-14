import { isTermKey, TERMS, type TermKey } from './terms';

declare const htmlBrand: unique symbol;
/** Markup produced by the formatters from authored (trusted) content; the only thing allowed in `innerHTML`. */
export type Html = string & { readonly [htmlBrand]: true };
// eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- the single place that mints `Html`
export const mintHtml = (s: string): Html => s as Html;

const EN_CLASS = 'ms-[.3em] font-serif text-[.74em] font-normal text-muted [direction:ltr] [unicode-bidi:isolate]';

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

/** `{{key}}` / `{{key|inflected}}` expanded in already-rendered HTML. */
export const expandTerms = (raw: string): string => renderTerms(raw);

export const fmtTerms = (raw: string): Html => mintHtml(renderTerms(raw));
export const termHtml = (key: TermKey): Html => mintHtml(termSpan(key, undefined));
