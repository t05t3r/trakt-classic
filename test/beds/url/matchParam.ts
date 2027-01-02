import type { ParamMatcher } from '@sveltejs/kit/params';

// Whether a route's param matcher accepts the value.
export function matchParam(matcher: ParamMatcher, value: string): boolean {
  const result = matcher['~standard'].validate(value);
  if (result instanceof Promise) throw new Error('A matcher is never async');

  return !result.issues;
}
