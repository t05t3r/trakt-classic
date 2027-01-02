import { describe, expect, it } from 'vitest';
import { isListSortKey } from './isListSortKey.ts';

const MENU_KEYS = [
  'rank',
  'added',
  'title',
  'released',
  'runtime',
  'popularity',
  'percentage',
  'votes',
  'my_rating',
];

describe('isListSortKey', () => {
  it.each(MENU_KEYS)('should take %s as a sort menu key', (by) => {
    expect(isListSortKey(by)).toBe(true);
  });

  it.each(['imdb_rating', 'random', ''])(
    'should not take %o as a sort menu key',
    (by) => {
      expect(isListSortKey(by)).toBe(false);
    },
  );
});
