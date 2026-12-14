/** Rust-style `Result`: fallible functions return it instead of throwing. */
export interface Ok<T> { readonly ok: true; readonly value: T }
export interface Err<E> { readonly ok: false; readonly error: E }
export type Result<T, E> = Ok<T> | Err<E>;

export const ok = <T>(value: T): Ok<T> => ({ ok: true, value });
export const err = <E>(error: E): Err<E> => ({ ok: false, error });

export function map<T, U, E>(r: Result<T, E>, f: (value: T) => U): Result<U, E> {
  return r.ok ? ok(f(r.value)) : r;
}

export function andThen<T, U, E>(r: Result<T, E>, f: (value: T) => Result<U, E>): Result<U, E> {
  return r.ok ? f(r.value) : r;
}

export function unwrapOr<T, E>(r: Result<T, E>, fallback: T): T {
  return r.ok ? r.value : fallback;
}

export function match<T, E, R>(r: Result<T, E>, arms: { readonly ok: (value: T) => R; readonly err: (error: E) => R }): R {
  return r.ok ? arms.ok(r.value) : arms.err(r.error);
}

/** Wrap a promise-returning call; the only place a rejection is turned into a value. */
export async function tryAsync<T>(f: () => Promise<T>): Promise<Result<T, string>> {
  try {
    return ok(await f());
  } catch (e: unknown) {
    return err(e instanceof Error ? e.message : String(e));
  }
}

/** Compile-time exhaustiveness check for `switch` over a union. */
export function assertNever(x: never): never {
  // eslint-disable-next-line no-restricted-syntax -- unreachable by construction
  throw new Error(`Unreachable: ${JSON.stringify(x)}`);
}
