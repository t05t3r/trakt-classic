import { describe, expect, it } from 'vitest';
import { toPageSteps } from './toPageSteps.ts';

const hrefOf = (page: number) => `/movies/trending?page=${page}` as const;

describe('util: toPageSteps', () => {
  it.each([
    {
      page: 'the first page',
      pages: { current: 1, total: 3 },
      hrefs: { prev: null, next: '/movies/trending?page=2' },
    },
    {
      page: 'a middle page',
      pages: { current: 2, total: 3 },
      hrefs: {
        prev: '/movies/trending?page=1',
        next: '/movies/trending?page=3',
      },
    },
    {
      page: 'the last page',
      pages: { current: 3, total: 3 },
      hrefs: { prev: '/movies/trending?page=2', next: null },
    },
    {
      page: 'the only page',
      pages: { current: 1, total: 1 },
      hrefs: { prev: null, next: null },
    },
    {
      page: 'a page of an unknown count',
      pages: { current: 2, total: undefined },
      hrefs: { prev: '/movies/trending?page=1', next: null },
    },
  ])('should link the pages either side of $page', ({ pages, hrefs }) => {
    expect(toPageSteps({ pages, hrefOf })).toEqual({
      prev: { href: hrefs.prev, label: 'Previous page' },
      next: { href: hrefs.next, label: 'Next page' },
    });
  });
});
