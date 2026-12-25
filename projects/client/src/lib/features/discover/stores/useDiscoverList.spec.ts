import { toDiscoverCard } from '$lib/features/discover/toDiscoverCard.ts';
import { DISCOVER_PAGE_SIZE } from '$lib/utils/DISCOVER_PAGE_SIZE.ts';
import { DISCOVER_LISTS } from '$mocks/data/discover/DISCOVER_LISTS.ts';
import { MOVIE_TRENDING_URL } from '$mocks/data/movies/MOVIE_TRENDING_URL.ts';
import { MoviesTrendingMappedMock } from '$mocks/data/movies/mapped/MoviesTrendingMappedMock.ts';
import { MoviesTrendingResponseMock } from '$mocks/data/movies/response/MoviesTrendingResponseMock.ts';
import { kindsOf } from '$test/beds/query/kindsOf.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { serveDiscoverPage } from '$test/beds/request/serveDiscoverPage.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { pagedItemsOf } from '$test/beds/store/pagedItemsOf.ts';
import { readingOf } from '$test/beds/store/readingOf.ts';
import { renderSettledHistory } from '$test/beds/store/renderSettledHistory.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { renderWatchedChange } from '$test/beds/store/renderWatchedChange.ts';
import { statusOf } from '$test/beds/store/statusOf.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { waitFor } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import { type DiscoverListValues, useDiscoverList } from './useDiscoverList.ts';

const VALUES: DiscoverListValues = {
  view: { type: 'movie', kind: 'trending' },
  page: 1,
  hidesWatched: false,
};

const discoverList = pagedItemsOf(useDiscoverList, VALUES);

describe('store: useDiscoverList', () => {
  it.each(DISCOVER_LISTS)(
    'should read $path, each entry with its discover card',
    async ({ view, path, inputs }) => {
      const { reading } = await renderStore(discoverList({ view }).store);

      const requests = await captureRequests(
        () => nextOf(statusOf(reading), 'ready'),
        { pathIncludes: path },
      );
      const ready = await nextOf(statusOf(reading), 'ready');

      expect(requests).toEqual([`GET ${path}`]);
      expect(ready.data.map((row) => row.entry)).toEqual(
        inputs.map(({ entry }) => entry),
      );
      expect(ready.data.map((row) => row.card)).toEqual(
        inputs.map(toDiscoverCard),
      );
    },
  );

  it('should ask for its page', async () => {
    const searches = recordSearches(MOVIE_TRENDING_URL, []);
    const { reading } = await renderStore(discoverList({ page: 3 }).store);

    await readingOf(reading, 'entries');

    expect(searches.map((search) => search.get('page'))).toEqual(['3']);
  });

  it('should read a full page with its item count and page meta, trendingUserCount included', async () => {
    serveDiscoverPage({
      url: MOVIE_TRENDING_URL,
      page: 2,
      pageCount: 5,
      itemCount: 190,
      trendingUserCount: 1234,
    });
    const { reading } = await renderStore(discoverList({ page: 2 }).store);

    const ready = await nextOf(statusOf(reading), 'ready');

    expect(ready.data).toHaveLength(DISCOVER_PAGE_SIZE);
    expect(ready.data.at(0)?.card.target.id).toBe(DISCOVER_PAGE_SIZE + 1);
    expect(await readingOf(reading, 'itemCount')).toBe(190);
    expect(await readingOf(reading, 'meta')).toEqual({
      type: 'paginated',
      current: 2,
      total: 5,
      itemCount: 190,
      trendingUserCount: 1234,
    });
  });

  it.each(
    [
      { states: {}, hidesWatched: false, sent: [null] },
      { states: { watched: 'fade' }, hidesWatched: false, sent: [null] },
      { states: { watched: 'hide' }, hidesWatched: true, sent: ['true'] },
      { states: { dropped: 'hide' }, hidesWatched: false, sent: [null] },
    ] as const,
  )(
    'should send ignore_watched as $sent under $states',
    async ({ states, hidesWatched, sent }) => {
      const searches = recordSearches(
        MOVIE_TRENDING_URL,
        MoviesTrendingResponseMock,
      );
      const { reading } = await renderSettledHistory(
        discoverList({ hidesWatched }, valueObservable(states)).store,
      );

      await nextOf(statusOf(reading), 'ready');

      expect(searches.map((search) => search.get('ignore_watched'))).toEqual(
        sent,
      );
    },
  );

  it.each([
    { hidesWatched: true, isEmptiedByHide: true },
    { hidesWatched: false, isEmptiedByHide: false },
  ])(
    'should put an empty answer down to the Hide only where the read asked for it, under hidesWatched $hidesWatched',
    async ({ hidesWatched, isEmptiedByHide }) => {
      servePaged({ url: MOVIE_TRENDING_URL, body: [] });
      const { reading } = await renderStore(
        discoverList({ hidesWatched }).store,
      );

      await nextOf(statusOf(reading), 'empty');

      expect(await readingOf(reading, 'isEmptiedByHide')).toBe(isEmptiedByHide);
    },
  );

  it('should put a page with rows down to no Hide', async () => {
    const { reading } = await renderStore(
      discoverList({ hidesWatched: true }).store,
    );

    await nextOf(statusOf(reading), 'ready');

    expect(await readingOf(reading, 'isEmptiedByHide')).toBe(false);
  });

  it('should replace a page past the last, a page count of 0, with page 1, reading loading until then', async () => {
    servePaged({ url: MOVIE_TRENDING_URL, body: [], page: 5, pageCount: 0 });
    const { store, replacePage } = discoverList({ page: 5 });
    const { reading } = await renderStore(store);
    const kinds = kindsOf(statusOf(reading));

    await waitFor(() => expect(replacePage).toHaveBeenCalledWith(1));

    expect(kinds).toEqual(['loading']);
  });

  it('should read a failed read as error, and land the page on Retry', async () => {
    failOnce(MOVIE_TRENDING_URL);
    const { reading } = await renderStore(discoverList({}).store);

    const failed = await nextOf(statusOf(reading), 'error');
    failed.retry();
    const ready = await nextOf(statusOf(reading), 'ready');

    expect(ready.data.map((row) => row.card)).toEqual(
      MoviesTrendingMappedMock.map((entry) =>
        toDiscoverCard({ kind: 'trending', entry })
      ),
    );
  });

  describe('a change of the eye', () => {
    async function renderToggled() {
      const searches = recordSearches(
        MOVIE_TRENDING_URL,
        MoviesTrendingResponseMock,
      );
      const change = await renderWatchedChange(
        discoverList,
        renderSettledHistory,
      );

      return { searches, ...change };
    }

    it('should fade the watched rows when fade comes on, with no request', async () => {
      const { searches, states, statuses, waitForLateRequests } =
        await renderToggled();

      states.next({ watched: 'fade' });
      await waitForLateRequests();

      expect(searches).toHaveLength(1);
      expect(statuses.at(-1)).toMatchObject({
        kind: 'ready',
        data: [{ isFaded: true }, { isFaded: false }],
      });
    });

    it('should keep its arm when hide comes on, with no request', async () => {
      const { searches, states, waitForLateRequests } = await renderToggled();

      states.next({ watched: 'hide' });
      await waitForLateRequests();

      expect(searches.map((search) => search.get('ignore_watched'))).toEqual([
        null,
      ]);
    });
  });
});
