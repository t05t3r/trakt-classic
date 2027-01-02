import { describe, expect, it } from 'vitest';
import { matchParam } from '#test/beds/url/matchParam.ts';
import { params } from './params.ts';

describe('param: personSlug', () => {
  it.each(['this_month', 'updates'])('should reject the list %s', (list) => {
    expect(matchParam(params.personSlug, list)).toBe(false);
  });

  it.each(['x%2F..%2Fusers', 'x/../users', 'Matt-Damon', ''])(
    "should reject '%s'",
    (param) => {
      expect(matchParam(params.personSlug, param)).toBe(false);
    },
  );

  it.each([
    'matt-damon',
    '50-cent',
    '1892',
    '3f2b8c1e-5d47-4a90-8e6b-0c9d7f21a354',
    'matt_damon',
  ])('should accept the person slug %s', (slug) => {
    expect(matchParam(params.personSlug, slug)).toBe(true);
  });
});
