import type { WatchedInHistoryTarget } from '#lib/features/media-actions/isWatchedInHistory.ts';
import { toListItemCard } from '#lib/features/media-card/toListItemCard.ts';
import type { FavoritedEntry } from '#lib/requests/models/FavoritedEntry.ts';
import type { ListItem } from '#lib/requests/models/ListItem.ts';
import { LIST_PAGE_SIZE } from '#lib/utils/LIST_PAGE_SIZE.ts';
import { MovieHereticMappedMock } from '#mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { ShowDevsMappedMock } from '#mocks/data/summary/shows/devs/ShowDevsMappedMock.ts';
import { WatchlistPreviewMappedMock } from '#mocks/data/sync/mapped/WatchlistPreviewMappedMock.ts';
import { FavoritedMoviesMappedMock } from '#mocks/data/users/mapped/FavoritedMoviesMappedMock.ts';
import { FavoritedShowsMappedMock } from '#mocks/data/users/mapped/FavoritedShowsMappedMock.ts';
import { WATCHED_MOVIES_URL } from '#mocks/data/users/WATCHED_MOVIES_URL.ts';
import { WATCHED_SHOWS_URL } from '#mocks/data/users/WATCHED_SHOWS_URL.ts';
import { itemOfType } from '#test/beds/dashboard/itemOfType.ts';
import { failOnce } from '#test/beds/request/failOnce.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { collectDistinctStates } from '#test/beds/store/collectDistinctStates.ts';
import { readKnown } from '#test/beds/store/readKnown.ts';
import { renderReads } from '#test/beds/store/renderReads.ts';
import { renderSettledHistory } from '#test/beds/store/renderSettledHistory.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { valueObservable } from '#test/beds/store/valueObservable.ts';
import { BehaviorSubject, type Observable } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { useWatchedCount } from './useWatchedCount.ts';

type Entries = ReadonlyArray<ListItem> | null | undefined;

const WATCHED_ITEMS: ReadonlyArray<ListItem> = [
  { ...itemOfType('movie'), entry: MovieHereticMappedMock },
  { ...itemOfType('show'), entry: ShowDevsMappedMock },
];
const LIST_ITEMS = [...WatchlistPreviewMappedMock, ...WATCHED_ITEMS];

const TWO_PAGE_COUNT = LIST_PAGE_SIZE + WATCHED_ITEMS.length;

function favoriteTarget({ item }: FavoritedEntry): WatchedInHistoryTarget {
  return 'episode' in item
    ? { type: 'show', id: item.id, episode: item.episode }
    : { type: 'movie', id: item.id };
}

function listWatched(entries: Observable<Entries>, count: number) {
  return useWatchedCount({
    entries,
    count,
    toTarget: (item) => toListItemCard(item).target,
  });
}

describe('store: useWatchedCount', () => {
  it("should count a single page's watched items over the count", async () => {
    // The mocked favourites are Heretic, watched, and Silo, one episode in.
    const { watched } = await renderSettledHistory(() => ({
      watched: useWatchedCount({
        entries: valueObservable([
          ...FavoritedMoviesMappedMock,
          ...FavoritedShowsMappedMock,
        ]),
        count: 2,
        toTarget: favoriteTarget,
      }),
    }));

    expect(await readKnown(watched)).toEqual({
      watched: 1,
      total: 2,
    });
  });

  it('should read an empty list as none watched, its entries not known', async () => {
    const { reads } = await renderReads(() =>
      listWatched(valueObservable(undefined), 0)
    );

    expect(reads.at(0)).toEqual({
      watched: 0,
      total: 0,
    });
  });

  it('should read nothing until the entries are known', async () => {
    const entries = new BehaviorSubject<Entries>(undefined);
    const { watched } = await renderSettledHistory(() => ({
      watched: listWatched(entries, TWO_PAGE_COUNT),
    }));
    const reads = collectDistinctStates(watched);
    expect(reads).toEqual([undefined]);

    entries.next(LIST_ITEMS);

    expect(await readKnown(watched)).toEqual({
      watched: 2,
      total: TWO_PAGE_COUNT,
    });
  });

  it('should read nothing until the history is known', async () => {
    const history = holdRequest({ method: 'get', url: WATCHED_SHOWS_URL });
    const { watched } = await renderStore(() => ({
      watched: listWatched(
        valueObservable(WatchlistPreviewMappedMock),
        WatchlistPreviewMappedMock.length,
      ),
    }));
    const reads = collectDistinctStates(watched);

    await history.requested;
    expect(reads).toEqual([undefined]);

    history.release();
    expect(await readKnown(watched)).toEqual({
      watched: 0,
      total: WatchlistPreviewMappedMock.length,
    });
  });

  it("should read null once the entries' read failed", async () => {
    const { watched } = await renderSettledHistory(() => ({
      watched: listWatched(valueObservable(null), TWO_PAGE_COUNT),
    }));

    expect(await readKnown(watched)).toBeNull();
  });

  it('should read null once the history fails', async () => {
    failOnce(WATCHED_MOVIES_URL);
    const { watched } = await renderStore(() => ({
      watched: listWatched(
        valueObservable(WatchlistPreviewMappedMock),
        WatchlistPreviewMappedMock.length,
      ),
    }));

    expect(await readKnown(watched)).toBeNull();
  });
});
