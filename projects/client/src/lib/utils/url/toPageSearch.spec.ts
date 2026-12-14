import { describe, expect, it } from 'vitest';
import { toPageSearch } from './toPageSearch.ts';

describe('util: toPageSearch', () => {
  it.each([
    [2, '2'],
    [120, '120'],
  ])('should write page %s as %s', (page, written) => {
    expect(toPageSearch(page)).toEqual({ page: written });
  });

  it.each([1, 0, -1, undefined, null])(
    'should clear the page for %s',
    (page) => {
      expect(toPageSearch(page)).toEqual({ page: null });
    },
  );
});
