import { urlAt } from '$test/beds/url/urlAt.ts';
import { describe, expect, it } from 'vitest';
import { toSearchLink } from './toSearchLink.ts';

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
      expect(toSearchLink({ type, query: 'dune', url: urlAt(from) }))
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
      expect(toSearchLink({ type, query: 'dune', url: urlAt(from) }))
        .toEqual({ href: to, replaceState: false });
    },
  );

  it.each(
    [
      '/shows/trending?page=2&fade=watched',
      '/users/me/watchlist?hide=watched&type=movies',
      '/searches?fade=watched',
    ] as const,
  )('should carry only the term from %s', (from) => {
    expect(toSearchLink({ type: 'shows', query: 'dune', url: urlAt(from) }))
      .toEqual({ href: '/search/shows?query=dune', replaceState: false });
  });

  it('should trim and encode the term', () => {
    const url = urlAt('/dashboard');

    expect(toSearchLink({ type: 'media', query: ' law & order ', url }).href)
      .toBe('/search?query=law+%26+order');
  });

  it('should leave the term out when there is none', () => {
    const url = urlAt('/search/shows?query=silo&hide=watched');

    expect(toSearchLink({ type: 'shows', query: '  ', url }))
      .toEqual({ href: '/search/shows?hide=watched', replaceState: true });
  });

  describe('with a page', () => {
    it.each(
      [
        {
          type: 'people',
          query: 'silo',
          page: 3,
          from: '/search/people?query=silo',
          to: '/search/people?query=silo&page=3',
        },
        {
          type: 'shows',
          query: 'silo',
          page: 3,
          from: '/search/shows?query=silo&fade=watched',
          to: '/search/shows?query=silo&fade=watched&page=3',
        },
        {
          type: 'media',
          query: 'silo',
          page: 3,
          from: '/search?query=silo&hide=watched',
          to: '/search?query=silo&hide=watched&page=3',
        },
        {
          type: 'lists',
          query: '',
          page: 1,
          from: '/search/lists?page=2',
          to: '/search/lists',
        },
      ] as const,
    )('should link page $page of $from to $to', ({ from, to, ...link }) => {
      expect(toSearchLink({ ...link, url: urlAt(from) }).href).toBe(to);
    });

    it.each(
      [
        { listsType: 'official', to: '/search/lists?type=official&page=2' },
        { listsType: 'personal', to: '/search/lists?type=personal&page=2' },
        { listsType: 'all', to: '/search/lists?page=2' },
      ] as const,
    )(
      'should link page 2 of the $listsType lists of no term to $to',
      ({ listsType, to }) => {
        const url = urlAt(`/search/lists?type=${listsType}`);

        expect(
          toSearchLink({ type: 'lists', listsType, query: '', page: 2, url })
            .href,
        ).toBe(to);
      },
    );
  });

  describe('the lists type', () => {
    it.each(['personal', 'official'] as const)(
      'should add the %s type to a link with no term',
      (listsType) => {
        const url = urlAt('/shows/trending');

        expect(toSearchLink({ type: 'lists', listsType, query: '', url }))
          .toEqual({
            href: `/search/lists?type=${listsType}`,
            replaceState: false,
          });
      },
    );

    it('should replace the lists type of the page it stands on, its term and page dropped', () => {
      const url = urlAt('/search/lists?query=silo&type=official&page=2');

      expect(
        toSearchLink({ type: 'lists', listsType: 'personal', query: '', url }),
      ).toEqual({ href: '/search/lists?type=personal', replaceState: true });
    });

    it('should leave the lists type out beside a term', () => {
      const url = urlAt('/shows/trending');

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
