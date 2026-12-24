import { describe, expect, it } from 'vitest';
import { toSearchLink } from './toSearchLink.ts';

const at = (path: string) => new URL(`http://localhost${path}`);

describe('util: toSearchLink', () => {
  it.each(
    [
      { type: 'media', from: '/search', to: '/search?query=dune' },
      {
        type: 'shows',
        from: '/search/shows?query=silo&fade=watched&page=3',
        to: '/search/shows?query=dune&fade=watched',
      },
      {
        type: 'lists',
        from: '/search/lists?type=official&page=2',
        to: '/search/lists?query=dune',
      },
    ] as const,
  )(
    'should replace $from with $to on its own type',
    ({ type, from, to }) => {
      expect(toSearchLink({ type, query: 'dune', url: at(from) }))
        .toEqual({ href: to, replaceState: true });
    },
  );

  it.each(
    [
      {
        type: 'movies',
        from: '/search/shows?query=silo&fade=watched&page=3',
        to: '/search/movies?query=dune&fade=watched',
      },
      {
        type: 'media',
        from: '/search/movies?query=silo&hide=watched',
        to: '/search?query=dune&hide=watched',
      },
      {
        type: 'people',
        from: '/search?query=silo&fade=watched&hide=watched&page=3',
        to: '/search/people?query=dune',
      },
      {
        type: 'media',
        from: '/search/lists?type=official',
        to: '/search?query=dune',
      },
    ] as const,
  )(
    'should add an entry from $from to $to on another type',
    ({ type, from, to }) => {
      expect(toSearchLink({ type, query: 'dune', url: at(from) }))
        .toEqual({ href: to, replaceState: false });
    },
  );

  it.each([
    '/shows/trending?page=2&fade=watched',
    '/users/me/watchlist?hide=watched&type=movies',
    '/searches?fade=watched',
  ])('should carry only the term from %s', (from) => {
    expect(toSearchLink({ type: 'shows', query: 'dune', url: at(from) }))
      .toEqual({ href: '/search/shows?query=dune', replaceState: false });
  });

  it('should trim and encode the term', () => {
    const url = at('/dashboard');

    expect(toSearchLink({ type: 'media', query: ' law & order ', url }).href)
      .toBe('/search?query=law+%26+order');
  });

  it('should leave the term out when there is none', () => {
    const url = at('/search/shows?query=silo&hide=watched');

    expect(toSearchLink({ type: 'shows', query: '  ', url }))
      .toEqual({ href: '/search/shows?hide=watched', replaceState: true });
  });

  describe('the lists type', () => {
    it.each(['personal', 'official'] as const)(
      'should add the %s type to a link with no term',
      (listsType) => {
        const url = at('/shows/trending');

        expect(toSearchLink({ type: 'lists', listsType, query: '', url }))
          .toEqual({
            href: `/search/lists?type=${listsType}`,
            replaceState: false,
          });
      },
    );

    it('should replace the lists type of the page it stands on, its term and page dropped', () => {
      const url = at('/search/lists?query=silo&type=official&page=2');

      expect(
        toSearchLink({ type: 'lists', listsType: 'personal', query: '', url }),
      ).toEqual({ href: '/search/lists?type=personal', replaceState: true });
    });

    it('should leave the lists type out beside a term', () => {
      const url = at('/shows/trending');

      expect(
        toSearchLink({
          type: 'lists',
          listsType: 'official',
          query: 'dune',
          url,
        }),
      ).toEqual({ href: '/search/lists?query=dune', replaceState: false });
    });
  });
});
