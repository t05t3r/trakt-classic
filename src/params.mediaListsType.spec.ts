import { describe, expect, it } from 'vitest';
import { matchParam } from '#test/beds/url/matchParam.ts';
import { params } from './params.ts';

describe('param: mediaListsType', () => {
  it.each(['official', 'me', 'all'])('should accept the type %s', (param) => {
    expect(matchParam(params.mediaListsType, param)).toBe(true);
  });

  it.each(['', 'personal', 'watchlist', 'favorites', 'mine', 'Official'])(
    "should reject '%s'",
    (param) => {
      expect(matchParam(params.mediaListsType, param)).toBe(false);
    },
  );
});
