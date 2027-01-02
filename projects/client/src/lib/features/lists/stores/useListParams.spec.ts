import { LIST_DEFAULT_SORT } from '$mocks/data/lists/LIST_DEFAULT_SORT.ts';
import { OFF_MENU_LIST_SORT } from '$mocks/data/lists/OFF_MENU_LIST_SORT.ts';
import { FAVORITES_PATH } from '$mocks/data/users/FAVORITES_PATH.ts';
import { WATCHLIST_PATH } from '$mocks/data/users/WATCHLIST_PATH.ts';
import { REPAGING_CHANGES } from '$test/beds/filters/REPAGING_CHANGES.ts';
import { withEyeStates } from '$test/beds/filters/withEyeStates.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { expectOneReplace } from '$test/beds/url/expectOneReplace.ts';
import { followNavigations } from '$test/beds/url/followNavigations.svelte.ts';
import { lastReplace } from '$test/beds/url/lastReplace.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { LIST_TYPES } from '$lib/features/lists/LIST_TYPES.ts';
import type { Observable } from 'rxjs';
import { type ListParams, useListParams } from './useListParams.ts';

function renderWatchlistParams() {
  return renderStore(() => useListParams({ types: LIST_TYPES.watchlist }));
}

type WatchlistParams = Awaited<ReturnType<typeof renderWatchlistParams>>;

function renderParamsAtOffMenuDefault() {
  return renderStore(() =>
    useListParams({
      types: LIST_TYPES.watchlist,
      defaultSort: OFF_MENU_LIST_SORT,
    })
  );
}

function renderParamsAtListDefault() {
  return renderStore(() =>
    useListParams({
      types: LIST_TYPES.watchlist,
      defaultSort: LIST_DEFAULT_SORT,
    })
  );
}

describe('store: useListParams', () => {
  describe('typing', () => {
    it("should type the favorites' type as a movie or a show", () => {
      const favorites =
        expectTypeOf(() => useListParams({ types: LIST_TYPES.favorites }))
          .returns;

      favorites.toHaveProperty('type')
        .toEqualTypeOf<Observable<'movie' | 'show' | null>>();
      favorites.toHaveProperty('setType').parameter(0)
        .toEqualTypeOf<'movie' | 'show' | null>();
    });

    it("should type the watchlist's type as any list type", () => {
      const watchlist =
        expectTypeOf(() => useListParams({ types: LIST_TYPES.watchlist }))
          .returns;

      watchlist.toHaveProperty('type').toEqualTypeOf<
        Observable<'movie' | 'show' | 'season' | 'episode' | null>
      >();
      watchlist.toHaveProperty('setType').parameter(0)
        .toEqualTypeOf<'movie' | 'show' | 'season' | 'episode' | null>();
    });

    it("should name the favorites' params as ListParams over its types", () => {
      expectTypeOf(() => useListParams({ types: LIST_TYPES.favorites }))
        .returns.toEqualTypeOf<ListParams<'movie' | 'show'>>();
    });
  });

  describe('types', () => {
    it('should return the types it was given', async () => {
      openAt(FAVORITES_PATH);
      const params = await renderStore(() =>
        useListParams({ types: LIST_TYPES.favorites })
      );

      expect(params.types).toEqual(['movie', 'show']);
    });
  });

  describe('reading', () => {
    it.each([
      { search: '', sort: { by: 'rank', how: 'asc' } },
      { search: '?sort=title,asc', sort: { by: 'title', how: 'asc' } },
      { search: '?sort=votes,asc', sort: { by: 'votes', how: 'asc' } },
      {
        search: '?sort=popularity,desc',
        sort: { by: 'popularity', how: 'desc' },
      },
      { search: '?sort=name,asc', sort: { by: 'rank', how: 'asc' } },
    ])(
      'should read $search as the sort $sort.by $sort.how',
      async ({ search, sort }) => {
        openAt(`${WATCHLIST_PATH}${search}`);
        const params = await renderWatchlistParams();

        expect(await readKnown(params.sort)).toEqual(sort);
      },
    );

    it.each([
      { search: '', type: null },
      { search: '?display=movie', type: 'movie' },
      { search: '?display=episode', type: 'episode' },
      { search: '?display=movies', type: null },
      { search: '?display=person', type: null },
      { search: '?display=movie,show', type: null },
    ])(
      'should read $search as the type $type on the watchlist',
      async ({ search, type }) => {
        openAt(`${WATCHLIST_PATH}${search}`);
        const params = await renderWatchlistParams();

        expect(await readKnown(params.type)).toBe(type);
      },
    );

    it.each([
      { search: '?display=show', type: 'show' },
      { search: '?display=season', type: null },
      { search: '?display=episode', type: null },
    ])(
      "should read $search as the type $type in the screen's own subset",
      async ({ search, type }) => {
        openAt(`${FAVORITES_PATH}${search}`);
        const params = await renderStore(() =>
          useListParams({ types: LIST_TYPES.favorites })
        );

        expect(await readKnown(params.type)).toBe(type);
      },
    );

    it.each([
      { search: '', genre: null },
      { search: '?genres=drama', genre: 'drama' },
      { search: '?genres=science-fiction', genre: 'science-fiction' },
      { search: '?genres=drama,horror', genre: null },
      { search: '?genres=telenovela', genre: null },
    ])('should read $search as the genre $genre', async ({ search, genre }) => {
      openAt(`${WATCHLIST_PATH}${search}`);
      const params = await renderWatchlistParams();

      expect(await readKnown(params.genre)).toBe(genre);
    });

    it('should read ?page=4 as page 4', async () => {
      openAt(`${WATCHLIST_PATH}?page=4`);
      const params = await renderWatchlistParams();

      expect(await readKnown(params.page)).toBe(4);
    });

    it('should read every eye state the URL holds', async () => {
      openAt(`${WATCHLIST_PATH}?fade=watched&hide=dropped`);
      const params = await renderWatchlistParams();

      expect(await readKnown(params.states)).toEqual({
        watched: 'fade',
        dropped: 'hide',
      });
    });

    it('should read ?hide=watched as Watched hidden', async () => {
      openAt(`${WATCHLIST_PATH}?hide=watched`);
      const params = await renderWatchlistParams();

      expect(await readKnown(params.states)).toEqual({ watched: 'hide' });
    });

    it('should read the hidden states apart, each of them a change of the rows', async () => {
      openAt(`${WATCHLIST_PATH}?fade=watched&hide=dropped,rated`);
      const params = await renderWatchlistParams();

      expect(await readKnown(params.hidden)).toEqual({
        dropped: 'hide',
        rated: 'hide',
      });
    });
  });

  it('should read ?terms=silo as the term', async () => {
    openAt(`${WATCHLIST_PATH}?terms=silo`);
    const { terms } = await renderWatchlistParams();

    expect(await readKnown(terms.term)).toBe('silo');
  });

  describe('writing', () => {
    it('should select a sort at its default direction and drop the page in one replace', async () => {
      openAt(`${WATCHLIST_PATH}?page=3&hide=watched`);
      const { selectSort } = await renderWatchlistParams();

      await selectSort('added');

      expectOneReplace();
      expect(lastReplace()).toBe(
        `${WATCHLIST_PATH}?hide=watched&sort=added,desc`,
      );
    });

    it('should reverse the sort and drop the page in one replace', async () => {
      openAt(`${WATCHLIST_PATH}?sort=title,asc&page=3`);
      const { reverseSort } = await renderWatchlistParams();

      await reverseSort();

      expectOneReplace();
      expect(lastReplace()).toBe(`${WATCHLIST_PATH}?sort=title,desc`);
    });

    it('should set the type and drop the page in one replace', async () => {
      openAt(`${WATCHLIST_PATH}?genres=drama&page=3`);
      const { setType } = await renderWatchlistParams();

      await setType('season');

      expectOneReplace();
      expect(lastReplace()).toBe(
        `${WATCHLIST_PATH}?genres=drama&display=season`,
      );
    });

    it('should clear the type and drop the page in one replace', async () => {
      openAt(`${WATCHLIST_PATH}?display=movie&page=3`);
      const { setType } = await renderWatchlistParams();

      await setType(null);

      expectOneReplace();
      expect(lastReplace()).toBe(WATCHLIST_PATH);
    });

    it('should set the genre and drop the page in one replace', async () => {
      openAt(`${WATCHLIST_PATH}?sort=title,asc&page=3`);
      const { setGenre } = await renderWatchlistParams();

      await setGenre('horror');

      expectOneReplace();
      expect(lastReplace()).toBe(
        `${WATCHLIST_PATH}?sort=title,asc&genres=horror`,
      );
    });

    it('should clear the genre and drop the page in one replace', async () => {
      openAt(`${WATCHLIST_PATH}?genres=horror&page=3`);
      const { setGenre } = await renderWatchlistParams();

      await setGenre(null);

      expectOneReplace();
      expect(lastReplace()).toBe(WATCHLIST_PATH);
    });

    it('should set the term and drop the page in one replace', async () => {
      openAt(`${WATCHLIST_PATH}?genres=drama&hide=watched&page=3`);
      const { terms } = await renderWatchlistParams();

      await terms.set('silo');

      expectOneReplace();
      expect(lastReplace()).toBe(
        `${WATCHLIST_PATH}?genres=drama&hide=watched&terms=silo`,
      );
    });

    it.each<{
      change: string;
      write: (params: WatchlistParams) => Promise<void>;
      next: string;
    }>([
      {
        change: 'type',
        write: ({ setType }) => setType('movie'),
        next: 'display=movie',
      },
      {
        change: 'genre',
        write: ({ setGenre }) => setGenre('drama'),
        next: 'genres=drama',
      },
      {
        change: 'sort',
        write: ({ selectSort }) => selectSort('added'),
        next: 'sort=added,desc',
      },
      {
        change: 'eye state',
        write: ({ setStates }) => setStates(withEyeStates({ watched: 'hide' })),
        next: 'hide=watched',
      },
    ])(
      'should keep the term through a change of the $change',
      async ({ write, next }) => {
        openAt(`${WATCHLIST_PATH}?terms=silo&page=3`);

        await write(await renderWatchlistParams());

        expectOneReplace();
        expect(lastReplace()).toBe(`${WATCHLIST_PATH}?terms=silo&${next}`);
      },
    );

    it('should replace the page and keep the other params', async () => {
      openAt(`${WATCHLIST_PATH}?genres=drama&page=5`);
      const { replacePage } = await renderWatchlistParams();

      await replacePage(2);

      expectOneReplace();
      expect(lastReplace()).toBe(`${WATCHLIST_PATH}?genres=drama&page=2`);
    });

    it('should replace page 1 with no page in the URL', async () => {
      openAt(`${WATCHLIST_PATH}?sort=title,asc&page=3`);
      const { replacePage } = await renderWatchlistParams();

      await replacePage(1);

      expectOneReplace();
      expect(lastReplace()).toBe(`${WATCHLIST_PATH}?sort=title,asc`);
    });

    it.each(REPAGING_CHANGES)(
      'should replace $search with $next in one replace on $change',
      async ({ search, to, next }) => {
        openAt(`${WATCHLIST_PATH}${search}`);
        const { setStates } = await renderWatchlistParams();

        await setStates(withEyeStates(to));

        expectOneReplace();
        expect(lastReplace()).toBe(`${WATCHLIST_PATH}${next}`);
      },
    );
  });

  describe('with a default', () => {
    it('should read a bare URL as the default', async () => {
      openAt(WATCHLIST_PATH);
      const params = await renderParamsAtListDefault();

      expect(await readKnown(params.sort)).toEqual(LIST_DEFAULT_SORT);
    });

    it.each([
      { search: '', isReversed: false, isDefault: true },
      { search: '?sort=title,asc', isReversed: true, isDefault: false },
      { search: '?sort=rank,asc', isReversed: false, isDefault: false },
    ])(
      'should read "$search" as reversed: $isReversed and the default: $isDefault',
      async ({ search, isReversed, isDefault }) => {
        openAt(`${WATCHLIST_PATH}${search}`);
        const params = await renderParamsAtListDefault();

        expect(await readKnown(params.sortFacts))
          .toMatchObject({ isReversed, isDefault });
      },
    );

    it('should write a Rank pick as rank ascending and read it back', async () => {
      followNavigations(WATCHLIST_PATH);
      const params = await renderParamsAtListDefault();

      await params.selectSort('rank');

      expect(lastReplace()).toBe(`${WATCHLIST_PATH}?sort=rank,asc`);
      expect(await readKnown(params.sort)).toEqual({ by: 'rank', how: 'asc' });
    });

    it("should write no sort on a pick of the default's key", async () => {
      openAt(`${WATCHLIST_PATH}?sort=rank,asc`);
      const { selectSort } = await renderParamsAtListDefault();

      await selectSort('title');

      expectOneReplace();
      expect(lastReplace()).toBe(WATCHLIST_PATH);
    });

    it('should write no sort on a reverse back to the default', async () => {
      openAt(`${WATCHLIST_PATH}?sort=title,asc`);
      const { reverseSort } = await renderParamsAtListDefault();

      await reverseSort();

      expectOneReplace();
      expect(lastReplace()).toBe(WATCHLIST_PATH);
    });
  });

  describe('with a default in a key the menu lacks', () => {
    it('should read a bare URL as the default', async () => {
      openAt(WATCHLIST_PATH);
      const params = await renderParamsAtOffMenuDefault();

      expect(await readKnown(params.sort))
        .toEqual({ by: 'imdb_rating', how: 'desc' });
    });

    it('should read a sort the URL holds over the default', async () => {
      openAt(`${WATCHLIST_PATH}?sort=title,asc`);
      const params = await renderParamsAtOffMenuDefault();

      expect(await readKnown(params.sort)).toEqual({ by: 'title', how: 'asc' });
    });

    it("should write no sort on a pick of the default's key", async () => {
      openAt(`${WATCHLIST_PATH}?sort=title,asc`);
      const { selectSort } = await renderParamsAtOffMenuDefault();

      await selectSort('imdb_rating');

      expectOneReplace();
      expect(lastReplace()).toBe(WATCHLIST_PATH);
    });
  });
});
