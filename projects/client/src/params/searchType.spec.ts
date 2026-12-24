import { describe, expect, it } from 'vitest';
import { match } from './searchType.ts';

describe('param: searchType', () => {
  it.each(['shows', 'movies', 'people', 'lists'])(
    'should accept the type %s',
    (param) => {
      expect(match(param)).toBe(true);
    },
  );

  it.each(['', 'media', 'episodes', 'show', 'users', 'Shows'])(
    "should reject '%s'",
    (param) => {
      expect(match(param)).toBe(false);
    },
  );
});
