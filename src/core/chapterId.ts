import { err, ok, type Result } from './result';

export type ChapterId = `ch${number}`;
export const isChapterId = (s: string): s is ChapterId => /^ch\d+$/.test(s);

/** `?chapter=ch02` -> ChapterId (default ch01). */
export function chapterIdFromSearch(search: string): Result<ChapterId, string> {
  const raw = new URLSearchParams(search).get('chapter') ?? 'ch01';
  return isChapterId(raw) ? ok(raw) : err(`Invalid chapter id "${raw}"`);
}
