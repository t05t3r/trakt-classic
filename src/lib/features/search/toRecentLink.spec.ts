import { urlAt } from '$test/beds/url/urlAt.ts';
import { describe, expect, it } from 'vitest';
import { toRecentLink } from './toRecentLink.ts';

const DASHBOARD = urlAt('/dashboard');

describe('util: toRecentLink', () => {
  it('should label a Shows & Movies search with its bare term', () => {
    const link = toRecentLink({ term: 'silo', type: 'media' }, DASHBOARD);

    expect(link).toEqual({
      label: 'silo',
      removeLabel: 'Remove silo from Recent',
      href: '/search?query=silo',
      replaceState: false,
    });
  });

  it.each(
    [
      {
        type: 'shows',
        detail: 'in Shows',
        removeLabel: 'Remove silo in Shows from Recent',
      },
      {
        type: 'movies',
        detail: 'in Movies',
        removeLabel: 'Remove silo in Movies from Recent',
      },
      {
        type: 'people',
        detail: 'in People',
        removeLabel: 'Remove silo in People from Recent',
      },
      {
        type: 'lists',
        detail: 'in Lists',
        removeLabel: 'Remove silo in Lists from Recent',
      },
    ] as const,
  )(
    'should follow a $type search with "$detail", in its remove too',
    ({ type, detail, removeLabel }) => {
      expect(toRecentLink({ term: 'silo', type }, DASHBOARD)).toEqual({
        label: 'silo',
        detail,
        removeLabel,
        href: `/search/${type}?query=silo`,
        replaceState: false,
      });
    },
  );

  it("should replace the entry and keep the page's eye on the search's own type", () => {
    const url = urlAt('/search/shows?query=dune&hide=watched');

    expect(toRecentLink({ term: 'silo', type: 'shows' }, url)).toMatchObject({
      href: '/search/shows?query=silo&hide=watched',
      replaceState: true,
    });
  });
});
