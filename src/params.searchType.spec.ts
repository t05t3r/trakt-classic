import { describe, expect, it } from 'vitest';
import { matchParam } from '#test/beds/url/matchParam.ts';
import { params } from './params.ts';

describe('param: searchType', () => {
  it.each(['shows', 'movies', 'people', 'lists'])(
    'should accept the type %s',
    (param) => {
      expect(matchParam(params.searchType, param)).toBe(true);
    },
  );

  it.each(['', 'media', 'episodes', 'show', 'users', 'Shows'])(
    "should reject '%s'",
    (param) => {
      expect(matchParam(params.searchType, param)).toBe(false);
    },
  );
});
