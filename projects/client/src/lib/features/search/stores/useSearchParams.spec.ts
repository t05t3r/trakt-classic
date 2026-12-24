import { goto } from '$app/navigation';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { expectOneReplace } from '$test/beds/url/expectOneReplace.ts';
import { followNavigations } from '$test/beds/url/followNavigations.svelte.ts';
import { holdFirstNavigation } from '$test/beds/url/holdFirstNavigation.ts';
import { lastPush } from '$test/beds/url/lastPush.ts';
import { lastReplace } from '$test/beds/url/lastReplace.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { tick } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import { useSearchParams } from './useSearchParams.ts';

function renderAt(path: string) {
  openAt(path);
  return renderStore(() => useSearchParams());
}

describe('store: useSearchParams', () => {
  it.each([
    { search: '', query: '' },
    { search: '?query=', query: '' },
    { search: '?query=+++', query: '' },
    { search: '?query=silo', query: 'silo' },
    { search: '?query=++the+last+of+us+', query: 'the last of us' },
  ])('should read $search as the term $query', async ({ search, query }) => {
    const params = await renderAt(`/search${search}`);

    expect(await readKnown(params.query)).toBe(query);
  });

  it('should emit no term again when only its spaces change', async () => {
    followNavigations('/search', '?query=+silo');
    const { query, setQuery } = await renderStore(() => useSearchParams());
    const seen = collectStates(query);

    await setQuery('silo');
    await tick();
    await setQuery('dune');
    await tick();

    expect(seen).toEqual(['silo', 'dune']);
  });

  it('should read the page', async () => {
    const { page } = await renderAt('/search/people?query=silo&page=3');

    expect(await readKnown(page)).toBe(3);
  });

  it.each([
    { search: '', listsType: 'all' },
    { search: '?type=personal', listsType: 'personal' },
    { search: '?type=official', listsType: 'official' },
    { search: '?type=me', listsType: 'all' },
    { search: '?type=episodes', listsType: 'all' },
  ])(
    'should read $search as the lists type $listsType',
    async ({ search, listsType }) => {
      const params = await renderAt(`/search/lists${search}`);

      expect(await readKnown(params.listsType)).toBe(listsType);
    },
  );

  describe('setQuery', () => {
    it.each([
      { from: '/search', term: 'silo', to: '/search?query=silo' },
      { from: '/search', term: '  silo ', to: '/search?query=silo' },
      {
        from: '/search/people?query=silo&page=3',
        term: 'dune',
        to: '/search/people?query=dune',
      },
      {
        from: '/search/lists?type=official&page=2',
        term: 'dune',
        to: '/search/lists?query=dune',
      },
      {
        from: '/search/shows?query=silo&fade=watched&page=3',
        term: 'dune',
        to: '/search/shows?query=dune&fade=watched',
      },
      {
        from: '/search?query=silo&hide=watched&page=3',
        term: '',
        to: '/search?hide=watched',
      },
      { from: '/search/lists?query=silo', term: '  ', to: '/search/lists' },
      {
        from: '/search/lists?type=official&page=2',
        term: '',
        to: '/search/lists?type=official',
      },
    ])(
      'should replace $from with $to on the term $term',
      async ({ from, term, to }) => {
        const { setQuery } = await renderAt(from);

        await setQuery(term);

        expectOneReplace();
        expect(lastReplace()).toBe(to);
      },
    );
  });

  describe('setListsType', () => {
    it.each(
      [
        {
          from: '/search/lists?page=3',
          listsType: 'official',
          to: '/search/lists?type=official',
        },
        {
          from: '/search/lists?type=official&page=2',
          listsType: 'personal',
          to: '/search/lists?type=personal',
        },
        {
          from: '/search/lists?type=official&page=2',
          listsType: 'all',
          to: '/search/lists',
        },
      ] as const,
    )(
      'should replace $from with $to at $listsType',
      async ({ from, listsType, to }) => {
        const { setListsType } = await renderAt(from);

        await setListsType(listsType);

        expectOneReplace();
        expect(lastReplace()).toBe(to);
      },
    );

    it('should keep a pick that an empty field follows before it lands', async () => {
      const { setListsType, setQuery } = await renderAt('/search/lists');

      await Promise.all([setListsType('official'), setQuery('')]);

      expectOneReplace();
      expect(lastReplace()).toBe('/search/lists?type=official');
    });
  });

  describe('setType', () => {
    const SEARCH = 'query=silo&type=official&fade=watched&hide=watched&page=3';

    it.each(
      [
        { type: 'media', to: '/search?query=silo&fade=watched&hide=watched' },
        {
          type: 'shows',
          to: '/search/shows?query=silo&fade=watched&hide=watched',
        },
        {
          type: 'movies',
          to: '/search/movies?query=silo&fade=watched&hide=watched',
        },
        { type: 'people', to: '/search/people?query=silo' },
        { type: 'lists', to: '/search/lists?query=silo' },
      ] as const,
    )('should push $to on the type $type', async ({ type, to }) => {
      const { setType } = await renderAt(`/search/shows?${SEARCH}`);

      await setType(type);

      expect(goto).toHaveBeenCalledOnce();
      expect(lastPush()).toBe(to);
    });

    it('should keep a term whose replace has not landed', async () => {
      const held = holdFirstNavigation();
      const { setQuery, setType } = await renderAt('/search?query=silo');

      const termed = setQuery('dune');
      await vi.waitFor(() => expect(goto).toHaveBeenCalledOnce());
      const typed = setType('people');
      held.resolve();
      await Promise.all([termed, typed]);

      expect(goto).toHaveBeenCalledTimes(2);
      expect(lastPush()).toBe('/search/people?query=dune');
    });
  });

  it('should replace the page and keep the term', async () => {
    const { replacePage } = await renderAt('/search/lists?query=silo&page=9');

    await replacePage(2);

    expectOneReplace();
    expect(lastReplace()).toBe('/search/lists?query=silo&page=2');
  });
});
