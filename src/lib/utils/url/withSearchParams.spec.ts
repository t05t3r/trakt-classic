import { WATCHLIST_PATH } from '$mocks/data/users/WATCHLIST_PATH.ts';
import { urlAt } from '$test/beds/url/urlAt.ts';
import { describe, expect, it } from 'vitest';
import { withSearchParams } from './withSearchParams.ts';

describe('util: withSearchParams', () => {
  it('should set a param and keep the others and the hash', () => {
    const url = urlAt(`${WATCHLIST_PATH}?sort=title,asc#items`);

    const next = withSearchParams({ url, params: { page: '2' } });

    expect(next.href).toBe(
      urlAt(`${WATCHLIST_PATH}?sort=title,asc&page=2#items`).href,
    );
  });

  it('should replace a param already in the URL', () => {
    const url = urlAt(`${WATCHLIST_PATH}?page=2`);

    const next = withSearchParams({ url, params: { page: '3' } });

    expect(next.href).toBe(urlAt(`${WATCHLIST_PATH}?page=3`).href);
  });

  it('should remove a param written as null', () => {
    const url = urlAt(`${WATCHLIST_PATH}?page=2&display=movie`);

    const next = withSearchParams({ url, params: { page: null } });

    expect(next.href).toBe(urlAt(`${WATCHLIST_PATH}?display=movie`).href);
  });

  it('should write a comma in a value as a literal comma', () => {
    const url = urlAt(WATCHLIST_PATH);

    const next = withSearchParams({ url, params: { sort: 'added,desc' } });

    expect(next.href).toBe(urlAt(`${WATCHLIST_PATH}?sort=added,desc`).href);
  });

  it('should leave the URL it was given unchanged', () => {
    const url = urlAt(`${WATCHLIST_PATH}?page=2`);

    withSearchParams({ url, params: { page: null } });

    expect(url.href).toBe(urlAt(`${WATCHLIST_PATH}?page=2`).href);
  });
});
