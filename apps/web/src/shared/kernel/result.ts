/*
 * Shared kernel: tiny types every bounded context may use.
 * Domain code returns a Result instead of throwing, so failures are part of the type.
 */
export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const err = <E>(error: E): Result<never, E> => ({ ok: false, error });

/** A string that has been validated, e.g. Brand<string, "ShortCode">. */
export type Brand<T, B extends string> = T & { readonly __brand: B };
