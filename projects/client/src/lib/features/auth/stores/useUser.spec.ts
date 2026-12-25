import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { MAX_PAGE_LIMIT } from '$lib/requests/MAX_PAGE_LIMIT.ts';
import { DEVS } from '$mocks/data/media-actions/DEVS.ts';
import { MATRIX } from '$mocks/data/media-actions/MATRIX.ts';
import { SILO } from '$mocks/data/media-actions/SILO.ts';
import { SILO_SEASON } from '$mocks/data/media-actions/SILO_SEASON.ts';
import { WATCHLIST_URL } from '$mocks/data/sync/WATCHLIST_URL.ts';
import { DROPPED_AT } from '$mocks/data/users/DROPPED_AT.ts';
import { DROPPED_URL } from '$mocks/data/users/DROPPED_URL.ts';
import { FAVORITED_SHOWS_URL } from '$mocks/data/users/FAVORITED_SHOWS_URL.ts';
import { ExtendedUserSettingsMappedMock } from '$mocks/data/users/mapped/ExtendedUserSettingsMappedMock.ts';
import { UserRatedMappedMock } from '$mocks/data/users/mapped/UserRatedMappedMock.ts';
import { RATED_MOVIES_URL } from '$mocks/data/users/RATED_MOVIES_URL.ts';
import { server } from '$mocks/server.ts';
import { listedAtOf } from '$test/beds/media-actions/listedAtOf.ts';
import { kindsOf } from '$test/beds/query/kindsOf.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { movieListItem } from '$test/beds/request/movieListItem.ts';
import { pagedResponse } from '$test/beds/request/pagedResponse.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { http } from 'msw';
import type { Observable } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { useUser } from './useUser.ts';

const SILO_EPISODE_1_ID = 5165667;
const LISTED_AT = '2024-01-01T12:00:00.000Z';

type ShowsData = { shows: ReadonlyMap<number, unknown> };

describe('store: useUser', () => {
  describe('settings', () => {
    it("should hold the current user's settings", async () => {
      const { settings } = await renderStore(useUser);

      expect(await readKnown(settings)).toEqual(
        ExtendedUserSettingsMappedMock,
      );
    });
  });

  describe('watchlist', () => {
    it('should hold the watchlisted ids of every type, with their listed dates', async () => {
      const { watchlist } = await renderStore(useUser);

      const $watchlist = await readKnown(watchlist);

      expect([...$watchlist.movies]).toEqual([[MATRIX.id, listedAtOf(MATRIX)]]);
      expect([...$watchlist.shows]).toEqual([[SILO.id, listedAtOf(SILO)]]);
      expect([...$watchlist.seasons]).toEqual([
        [SILO_SEASON.id, listedAtOf(SILO_SEASON)],
      ]);
      expect([...$watchlist.episodes]).toEqual([
        [
          SILO_EPISODE_1_ID,
          listedAtOf({ type: 'episode', id: SILO_EPISODE_1_ID }),
        ],
      ]);
    });

    it('should fetch every page', async () => {
      server.use(
        http.get(
          WATCHLIST_URL,
          ({ request }) => {
            const page = Number(
              new URL(request.url).searchParams.get('page') ?? 1,
            );
            const id = page === 2 ? 2 : 1;

            return pagedResponse({
              body: [{ ...movieListItem(id), listed_at: LISTED_AT }],
              page,
              pageCount: 2,
            });
          },
        ),
      );
      const { watchlist } = await renderStore(useUser);

      const $watchlist = await readKnown(watchlist);

      expect([...$watchlist.movies.keys()]).toEqual([1, 2]);
    });
  });

  describe('dropped', () => {
    it('should hold the dropped show ids, with their dropped dates', async () => {
      const { dropped } = await renderStore(useUser);

      const $dropped = await readKnown(dropped);

      expect([...$dropped.shows]).toEqual([
        [DEVS.id, DROPPED_AT],
      ]);
    });

    it('should request 250 dropped shows per page', async () => {
      const searches = recordSearches(DROPPED_URL, []);
      const { dropped } = await renderStore(useUser);

      await readKnown(dropped);

      expect(searches.map((search) => search.get('limit'))).toEqual([
        String(MAX_PAGE_LIMIT),
      ]);
    });
  });

  describe('droppedStatus', () => {
    it('should read loading while the dropped shows load', async () => {
      const read = holdRequest({ method: 'get', url: DROPPED_URL });
      const { droppedStatus } = await renderStore(useUser);
      const kinds = kindsOf(droppedStatus);

      await read.requested;

      expect(kinds).toEqual(['loading']);
    });

    it('should read no dropped shows as ready, never as empty', async () => {
      servePaged({ url: DROPPED_URL, body: [] });
      const { droppedStatus } = await renderStore(useUser);
      const kinds = kindsOf(droppedStatus);

      const ready = await nextOf(droppedStatus, 'ready');

      expect(kinds).toEqual(['loading', 'ready']);
      expect(ready.data.shows.size).toBe(0);
    });
  });

  describe('show statuses', () => {
    const ROWS = [
      {
        status: 'droppedStatus',
        url: DROPPED_URL,
        shows: [[DEVS.id, DROPPED_AT]],
      },
      {
        status: 'watchlistStatus',
        url: WATCHLIST_URL,
        shows: [[SILO.id, listedAtOf(SILO)]],
      },
      {
        status: 'favoritesStatus',
        url: FAVORITED_SHOWS_URL,
        shows: [[SILO.id, expect.anything()]],
      },
      {
        status: 'ratingsStatus',
        url: RATED_MOVIES_URL,
        shows: [[SILO.id, UserRatedMappedMock.shows.get(SILO.id)]],
      },
    ] as const;

    it.each(ROWS)(
      'should read $status as ready with its show ids',
      async ({ status, shows }) => {
        const store = await renderStore(useUser);
        const read: Observable<SectionStatus<ShowsData>> = store[status];

        const ready = await nextOf(read, 'ready');

        expect([...ready.data.shows]).toEqual(shows);
      },
    );

    it.each(ROWS)(
      'should read a failed read of $status as error, and read again on retry',
      async ({ status, url, shows }) => {
        failOnce(url);
        const store = await renderStore(useUser);
        const read: Observable<SectionStatus<ShowsData>> = store[status];
        const kinds = kindsOf(read);

        const failed = await nextOf(read, 'error');
        failed.retry();
        const ready = await nextOf(read, 'ready');

        expect(kinds).toEqual(['loading', 'error', 'loading', 'ready']);
        expect([...ready.data.shows]).toEqual(shows);
      },
    );
  });
});
