import { describe, expect, it } from 'vitest';
import { match } from './mediaListsType.ts';

describe('param: mediaListsType', () => {
  it.each(['official', 'me', 'all'])('should accept the type %s', (param) => {
    expect(match(param)).toBe(true);
  });

  it.each(['', 'personal', 'watchlist', 'favorites', 'mine', 'Official'])(
    "should reject '%s'",
    (param) => {
      expect(match(param)).toBe(false);
    },
  );
});
