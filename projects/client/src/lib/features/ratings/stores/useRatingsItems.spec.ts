import type { WatchedFilter } from '$lib/features/filters/stores/useWatchedFilter.ts';
import { toListItemCard } from '$lib/features/media-card/toListItemCard.ts';
import { toListItemCover } from '$lib/features/media-card/toListItemCover.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { HISTORY_PAGE_SIZE } from '$lib/utils/HISTORY_PAGE_SIZE.ts';
import { UserRatingsMappedMock } from '$mocks/data/users/mapped/UserRatingsMappedMock.ts';
import { RATINGS_PATH } from '$mocks/data/users/RATINGS_PATH.ts';
import { USER_RATINGS_URL } from '$mocks/data/users/USER_RATINGS_URL.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { pagedItemsOf } from '$test/beds/store/pagedItemsOf.ts';
import { readingOf } from '$test/beds/store/readingOf.ts';
import { renderSettledHistory } from '$test/beds/store/renderSettledHistory.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { statusOf } from '$test/beds/store/statusOf.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { describe, expect, it } from 'vitest';
import { type RatingsItemsValues, useRatingsItems } from './useRatingsItems.ts';

const VALUES: RatingsItemsValues = {
  type: 'all',
  rating: 'all',
  page: 1,
};

type RatingsItemsOptions = Partial<RatingsItemsValues> & {
  filter?: WatchedFilter | null;
};

const ratingsItems = (
  { filter = null, ...values }: RatingsItemsOptions = {},
) =>
  pagedItemsOf(
    (props) => useRatingsItems({ ...props, watched: valueObservable(filter) }),
    VALUES,
  )(values);

describe('store: useRatingsItems', () => {
  it("should read the page's ratings, each with its list item card", async () => {
    const { reading } = await renderStore(ratingsItems().store);

    const ready = await nextOf(statusOf(reading), 'ready');

    expect(ready.data.map((row) => row.entry)).toEqual(UserRatingsMappedMock);
    expect(ready.data.map((row) => row.card)).toEqual(
      UserRatingsMappedMock.map(toListItemCard),
    );
  });

  it("should take the cover from the first rating's list item cover", async () => {
    const { reading } = await renderStore(ratingsItems().store);

    expect(await readingOf(reading, 'cover')).toBe(
      toListItemCover(assertDefined(UserRatingsMappedMock.at(0))),
    );
  });

  it('should read the page at the history page size', async () => {
    const searches = recordSearches(USER_RATINGS_URL, []);
    const { reading } = await renderStore(ratingsItems({ page: 3 }).store);

    await readingOf(reading, 'entries');

    expect(searches.map((search) => Object.fromEntries(search))).toEqual([
      expect.objectContaining({
        page: '3',
        limit: String(HISTORY_PAGE_SIZE),
      }),
    ]);
  });

  it('should carry the type and the rating to the request', async () => {
    const { store } = ratingsItems({ type: 'seasons', rating: '8' });

    const requests = await captureRequests(
      async () => {
        const { reading } = await renderStore(store);

        await readingOf(reading, 'entries');
      },
      { pathIncludes: RATINGS_PATH },
    );

    expect(requests).toEqual([`GET ${RATINGS_PATH}/seasons/8`]);
  });

  it('should fade the watched movie under the watched filter it is given', async () => {
    const { reading } = await renderSettledHistory(
      ratingsItems({ filter: 'fade' }).store,
    );

    const ready = await nextOf(statusOf(reading), 'ready');

    expect(ready.data.map((row) => [row.entry.type, row.isFaded])).toEqual([
      ['movie', true],
      ['show', false],
      ['season', false],
      ['episode', false],
    ]);
  });
});
