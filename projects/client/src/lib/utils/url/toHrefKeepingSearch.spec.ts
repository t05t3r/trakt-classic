import { WATCHLIST_PATH } from '$mocks/data/users/WATCHLIST_PATH.ts';
import { urlAt } from '$test/beds/url/urlAt.ts';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { toHrefKeepingSearch } from './toHrefKeepingSearch.ts';
import { toPageSearch } from './toPageSearch.ts';

describe('util: toHrefKeepingSearch', () => {
  it('should put every param of the URL on the path given, one no page reads included', () => {
    expect(
      toHrefKeepingSearch({
        url: urlAt('/shows/trending?fade=watched&ref=feed'),
        path: '/shows/popular',
      }),
    ).toBe('/shows/popular?fade=watched&ref=feed');
  });

  it('should change and clear the params it is given and keep the rest', () => {
    expect(
      toHrefKeepingSearch({
        url: urlAt(`${WATCHLIST_PATH}?sort=title,asc&page=3&genres=drama`),
        path: WATCHLIST_PATH,
        params: { sort: 'added,desc', page: null },
      }),
    ).toBe(`${WATCHLIST_PATH}?sort=added,desc&genres=drama`);
  });

  it('should give the bare path when no param is left', () => {
    expect(
      toHrefKeepingSearch({
        url: urlAt('/shows/trending?page=2'),
        path: '/shows/popular',
        params: { page: null },
      }),
    ).toBe('/shows/popular');
  });

  it('should leave out the hash', () => {
    expect(
      toHrefKeepingSearch({
        url: urlAt(`${WATCHLIST_PATH}?page=2#items`),
        path: WATCHLIST_PATH,
        params: toPageSearch(3),
      }),
    ).toBe(`${WATCHLIST_PATH}?page=3`);
  });

  it('should keep the path literal in its type', () => {
    expectTypeOf(
      toHrefKeepingSearch({ url: urlAt('/search'), path: '/search' as const }),
    ).toEqualTypeOf<`/search${string}`>();
  });

  describe('for a page step', () => {
    it.each([
      {
        name: 'add the page after the other params, a comma left literal',
        search: '?sort=added,desc&display=movie',
        page: 3,
        stepped: '?sort=added,desc&display=movie&page=3',
      },
      {
        name: 'add the page after the eye',
        search: '?hide=watched',
        page: 3,
        stepped: '?hide=watched&page=3',
      },
      {
        name: 'replace the page already in the URL',
        search: '?page=2&genres=drama',
        page: 5,
        stepped: '?page=5&genres=drama',
      },
      {
        name: 'link page 1 to the bare path when no other param is set',
        search: '?page=2',
        page: 1,
        stepped: '',
      },
    ])('should $name', ({ search, page, stepped }) => {
      expect(
        toHrefKeepingSearch({
          url: urlAt(`${WATCHLIST_PATH}${search}`),
          path: WATCHLIST_PATH,
          params: toPageSearch(page),
        }),
      ).toBe(`${WATCHLIST_PATH}${stepped}`);
    });
  });
});
