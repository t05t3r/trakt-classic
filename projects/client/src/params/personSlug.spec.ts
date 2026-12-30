import { describe, expect, it } from 'vitest';
import { match } from './personSlug.ts';

describe('param: personSlug', () => {
  it.each(['this_month', 'updates'])('should reject the list %s', (list) => {
    expect(match(list)).toBe(false);
  });

  it.each(['x%2F..%2Fusers', 'x/../users', 'Matt-Damon', ''])(
    "should reject '%s'",
    (param) => {
      expect(match(param)).toBe(false);
    },
  );

  it.each([
    'matt-damon',
    '50-cent',
    '1892',
    '3f2b8c1e-5d47-4a90-8e6b-0c9d7f21a354',
    'matt_damon',
  ])('should accept the person slug %s', (slug) => {
    expect(match(slug)).toBe(true);
  });
});
