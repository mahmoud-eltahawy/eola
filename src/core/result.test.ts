import { describe, expect, test } from 'bun:test';
import { andThen, err, map, match, ok, tryAsync, unwrapOr } from './result';

describe('Result', () => {
  test('map / andThen short-circuit on Err', () => {
    expect(map(ok(2), (n) => n * 2)).toEqual(ok(4));
    expect(map(err('boom'), (n: number) => n * 2)).toEqual(err('boom'));
    expect(andThen(ok(1), () => err('stop'))).toEqual(err('stop'));
  });
  test('unwrapOr / match', () => {
    expect(unwrapOr(err('x'), 7)).toBe(7);
    expect(match(ok(3), { ok: (n) => `ok ${n}`, err: (e: string) => e })).toBe('ok 3');
  });
  test('tryAsync turns a rejection into a value', async () => {
    const r = await tryAsync(() => Promise.reject(new Error('nope')));
    expect(r).toEqual(err('nope'));
  });
});
