import { MAX_PAGE_LIMIT } from '$lib/requests/MAX_PAGE_LIMIT.ts';
import { expect } from 'vitest';

// One request per page of the list, in order, each at the most a page holds, and no other.
export function expectWholeRead(
  searches: ReadonlyArray<URLSearchParams>,
  pageCount: number,
): void {
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1);

  expect(
    searches.map((search) => [search.get('page'), search.get('limit')]),
  ).toEqual(pages.map((page) => [String(page), String(MAX_PAGE_LIMIT)]));
}
