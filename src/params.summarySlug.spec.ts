import { describe, expect, it } from 'vitest';
import { matchParam } from '#test/beds/url/matchParam.ts';
import { params } from './params.ts';

describe('param: summarySlug', () => {
  it.each([
    'trending',
    'popular',
    'anticipated',
    'recommendations',
    'recommended',
    'boxoffice',
    'watched',
    'favorited',
    'played',
    'collected',
    'updates',
  ])('should reject the list %s', (list) => {
    expect(matchParam(params.summarySlug, list)).toBe(false);
  });

  it.each(['x%2F..%2Fusers', 'x/../users', 'From', ''])(
    "should reject '%s'",
    (param) => {
      expect(matchParam(params.summarySlug, param)).toBe(false);
    },
  );

  it.each([
    'from',
    'top-gun-maverick-2022',
    'from-2022',
    '1917',
    '3f2b8c1e-5d47-4a90-8e6b-0c9d7f21a354',
    'heretic_2024',
  ])('should accept the title slug %s', (slug) => {
    expect(matchParam(params.summarySlug, slug)).toBe(true);
  });
});
