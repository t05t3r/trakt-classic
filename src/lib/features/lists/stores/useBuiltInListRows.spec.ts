import { DEFAULT_LIST_VALUES } from '#lib/features/lists/_internal/DEFAULT_LIST_VALUES.ts';
import { LIST_TYPES } from '#lib/features/lists/LIST_TYPES.ts';
import { useListItems } from '#lib/features/lists/stores/useListItems.ts';
import { useListParams } from '#lib/features/lists/stores/useListParams.ts';
import { toListItemCover } from '#lib/features/media-card/toListItemCover.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { MovieHereticMappedMock } from '#mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { ShowSiloMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { WatchlistPreviewMappedMock } from '#mocks/data/sync/mapped/WatchlistPreviewMappedMock.ts';
import { SYNC_WATCHLIST_URL } from '#mocks/data/sync/SYNC_WATCHLIST_URL.ts';
import { WATCHLIST_URL } from '#mocks/data/sync/WATCHLIST_URL.ts';
import { FAVORITED_SHOWS_URL } from '#mocks/data/users/FAVORITED_SHOWS_URL.ts';
import { FAVORITES_PATH } from '#mocks/data/users/FAVORITES_PATH.ts';
import { FAVORITES_READ_URL } from '#mocks/data/users/FAVORITES_READ_URL.ts';
import { server } from '#mocks/server.ts';
import { nextOf } from '#test/beds/query/nextOf.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { notFound } from '#test/beds/request/notFound.ts';
import { servePaged } from '#test/beds/request/servePaged.ts';
import { readKnown } from '#test/beds/store/readKnown.ts';
import { readSettled } from '#test/beds/store/readSettled.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { statusOf } from '#test/beds/store/statusOf.ts';
import { openAt } from '#test/beds/url/openAt.ts';
import { http } from 'msw';
import { firstValueFrom, map, type Observable } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { type BuiltInListRow, useBuiltInListRows } from './useBuiltInListRows.ts';
import { toRequestLabel } from '#mocks/toRequestLabel.ts';

const countOf = (row: Observable<BuiltInListRow>) => readKnown(row.pipe(map(({ count }) => count)));

const thumbsOf = async (row: Observable<BuiltInListRow>) =>
  (await readKnown(row.pipe(map(({ posters }) => posters)))).map((poster) => poster.url.thumb);

describe('store: useBuiltInListRows', () => {
  describe('watchlist', () => {
    it('should count every item on the watchlist', async () => {
      const { watchlist } = await renderStore(() => useBuiltInListRows());

      // A movie, a show, a season and an episode.
      expect(await countOf(watchlist)).toBe(4);
    });

    it('should read the row at once, its count and posters unknown while the watchlist loads', async () => {
      holdRequest({ method: 'get', url: WATCHLIST_URL });
      holdRequest({ method: 'get', url: SYNC_WATCHLIST_URL });
      const { watchlist } = await renderStore(() => useBuiltInListRows());

      expect(await firstValueFrom(watchlist)).toEqual({
        count: undefined,
        posters: undefined,
      });
    });

    it('should read no count, its posters unknown, when the watchlist fails', async () => {
      server.use(http.get(WATCHLIST_URL, notFound), http.get(SYNC_WATCHLIST_URL, notFound));

      expect(await readSettled(() => useBuiltInListRows().watchlist)).toEqual({
        count: null,
        posters: undefined,
      });
    });

    it('should read no posters for an empty watchlist', async () => {
      servePaged({ url: SYNC_WATCHLIST_URL, body: [] });
      const { watchlist } = await renderStore(() => useBuiltInListRows());

      expect(await thumbsOf(watchlist)).toEqual([]);
    });

    it("should fan the preview's posters in the order they come, an episode's its show's", async () => {
      const { watchlist } = await renderStore(() => useBuiltInListRows());

      expect(await thumbsOf(watchlist)).toEqual([
        '/img/movies/000/259/852/posters/thumb/edaa502030.jpg.webp',
        '/img/movies/000/000/650/posters/thumb/69872078fd.jpg.webp',
        '/img/shows/000/155/534/posters/thumb/6b6d40b6de.jpg.webp',
        '/img/shows/000/170/054/posters/thumb/6c986db7d0.jpg.webp',
        '/img/seasons/000/456/019/posters/thumb/279e86a7d7.jpg.webp',
        '/img/shows/000/154/574/posters/thumb/5fea83a517.jpg.webp',
      ]);
    });
  });

  describe('favorites', () => {
    it('should count every favourite', async () => {
      const { favorites } = await renderStore(() => useBuiltInListRows());

      // Heretic and Silo.
      expect(await countOf(favorites)).toBe(2);
    });

    it('should read no count when the favourites fail', async () => {
      server.use(http.get(FAVORITED_SHOWS_URL, notFound));

      expect(await readSettled(() => useBuiltInListRows().favorites)).toMatchObject({
        count: null,
      });
    });

    it("should fan the favourites' posters in rank order", async () => {
      const { favorites } = await renderStore(() => useBuiltInListRows());

      expect(await thumbsOf(favorites)).toEqual([
        MovieHereticMappedMock.poster.url.thumb,
        ShowSiloMappedMock.poster.url.thumb,
      ]);
    });

    it("should read the fan from the Favorites page's own page 1", async () => {
      openAt(FAVORITES_PATH);

      const requests = await captureRequests(
        async () => {
          const { rows, page } = await renderStore(() => ({
            rows: useBuiltInListRows(),
            page: useListItems({
              list: 'favorites',
              params: useListParams({ types: LIST_TYPES.favorites }),
              values: DEFAULT_LIST_VALUES,
            }),
          }));
          await nextOf(statusOf(page.reading), 'ready');
          await thumbsOf(rows.favorites);
        },
        { pathIncludes: '/favorites/all/' },
      );

      expect(requests).toEqual([toRequestLabel('GET', FAVORITES_READ_URL)]);
    });
  });

  describe('cover', () => {
    it("should read the first watchlist item's fanart", async () => {
      const { cover } = await renderStore(() => useBuiltInListRows());

      expect(await readKnown(cover)).toBe(
        toListItemCover(assertDefined(WatchlistPreviewMappedMock.at(0))),
      );
    });

    it('should read no cover for an empty watchlist', async () => {
      servePaged({ url: SYNC_WATCHLIST_URL, body: [] });

      expect(await readSettled(() => useBuiltInListRows().cover)).toBeUndefined();
    });
  });
});
