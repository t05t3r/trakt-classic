import type { EyeStates } from '#lib/features/filters/EYE_STATES.ts';
import { toListItemCard } from '#lib/features/media-card/toListItemCard.ts';
import { toListItemCover } from '#lib/features/media-card/toListItemCover.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { HISTORY_PAGE_SIZE } from '#lib/utils/HISTORY_PAGE_SIZE.ts';
import { HIDES_WATCHED } from '#mocks/data/filters/HIDES_WATCHED.ts';
import { HERETIC } from '#mocks/data/media-actions/HERETIC.ts';
import { UserRatingsMappedMock } from '#mocks/data/users/mapped/UserRatingsMappedMock.ts';
import { RATINGS_MOVIE_ROW } from '#mocks/data/users/RATINGS_MOVIE_ROW.ts';
import { RATINGS_PATH } from '#mocks/data/users/RATINGS_PATH.ts';
import { USER_RATINGS_URL } from '#mocks/data/users/USER_RATINGS_URL.ts';
import { nextOf } from '#test/beds/query/nextOf.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { expectWholeRead } from '#test/beds/request/expectWholeRead.ts';
import { movieListItem } from '#test/beds/request/movieListItem.ts';
import { pagedResponse } from '#test/beds/request/pagedResponse.ts';
import { pageIds } from '#test/beds/request/pageIds.ts';
import { recordSearches } from '#test/beds/request/recordSearches.ts';
import { serveTwoPages } from '#test/beds/request/serveTwoPages.ts';
import { pagedItemsOf } from '#test/beds/store/pagedItemsOf.ts';
import { readingOf } from '#test/beds/store/readingOf.ts';
import { renderSettledHistory } from '#test/beds/store/renderSettledHistory.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { statusOf } from '#test/beds/store/statusOf.ts';
import { valueObservable } from '#test/beds/store/valueObservable.ts';
import { describe, expect, it } from 'vitest';
import { type RatingsItemsValues, useRatingsItems } from './useRatingsItems.ts';

const VALUES: RatingsItemsValues = {
  type: 'all',
  rating: 'all',
  hidden: {},
  term: '',
  page: 1,
};

const ratingsItems = pagedItemsOf(useRatingsItems, VALUES);

const ratedMovie = (id: number) => ({
  ...RATINGS_MOVIE_ROW,
  movie: movieListItem(id).movie,
});

describe('store: useRatingsItems', () => {
  it("should read the page's ratings, each with its list item card", async () => {
    const { reading } = await renderStore(ratingsItems({}).store);

    const ready = await nextOf(statusOf(reading), 'ready');

    expect(ready.data.map((row) => row.entry)).toEqual(UserRatingsMappedMock);
    expect(ready.data.map((row) => row.card)).toEqual(
      UserRatingsMappedMock.map(toListItemCard),
    );
  });

  it("should take the cover from the first rating's list item cover", async () => {
    const { reading } = await renderStore(ratingsItems({}).store);

    expect(await readingOf(reading, 'cover')).toBe(
      toListItemCover(assertDefined(UserRatingsMappedMock.at(0))),
    );
  });

  it.each<{ eye: string; states: EyeStates }>([
    { eye: 'no eye state', states: {} },
    { eye: 'a Fade alone', states: { watched: 'fade' } },
  ])(
    'should read the page at the history page size under $eye',
    async ({ states }) => {
      const searches = recordSearches(USER_RATINGS_URL, []);
      const { reading } = await renderStore(
        ratingsItems({ page: 3 }, valueObservable(states)).store,
      );

      await readingOf(reading, 'entries');

      expect(searches.map((search) => Object.fromEntries(search))).toEqual([
        expect.objectContaining({
          page: '3',
          limit: String(HISTORY_PAGE_SIZE),
        }),
      ]);
    },
  );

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

  it('should fade the watched movie under the eye states it is given', async () => {
    const { reading } = await renderSettledHistory(
      ratingsItems({}, valueObservable({ watched: 'fade' })).store,
    );

    const ready = await nextOf(statusOf(reading), 'ready');

    expect(ready.data.map((row) => [row.entry.type, row.isFaded])).toEqual([
      ['movie', true],
      ['show', false],
      ['season', false],
      ['episode', false],
    ]);
  });

  describe('under a Hide', () => {
    const unwatched = (id: number) => ratedMovie(9000 + id);

    it.each([
      { page: 1, count: HISTORY_PAGE_SIZE },
      { page: 2, count: 1 },
    ])(
      'should fill page $page of the view, its pages and its items counting what the Hide leaves',
      async ({ page, count }) => {
        // One rating more than a page of the view is left, the last on the second page read.
        serveTwoPages({
          url: USER_RATINGS_URL,
          first: [
            ratedMovie(HERETIC.id),
            ...pageIds({ page: 1, pageSize: HISTORY_PAGE_SIZE }).map(unwatched),
          ],
          second: [unwatched(HISTORY_PAGE_SIZE + 1)],
        });
        const { reading } = await renderStore(
          ratingsItems({ ...HIDES_WATCHED, page }).store,
        );

        const ready = await nextOf(statusOf(reading), 'ready');

        expect(ready.data).toHaveLength(count);
        expect(await readingOf(reading, 'pages')).toEqual({
          current: page,
          total: 2,
        });
        expect(await readingOf(reading, 'itemCount')).toBe(
          HISTORY_PAGE_SIZE + 1,
        );
      },
    );

    it('should read every rating of the type and value at the most a page holds, whichever page it is given', async () => {
      const searches = recordSearches(
        USER_RATINGS_URL,
        () => pagedResponse({ body: [ratedMovie(HERETIC.id)] }),
      );
      const { store } = ratingsItems({
        ...HIDES_WATCHED,
        type: 'movies',
        rating: '8',
        page: 3,
      });

      const requests = await captureRequests(
        async () => {
          const { reading } = await renderStore(store);

          await readingOf(reading, 'entries');
        },
        { pathIncludes: RATINGS_PATH },
      );

      expect(requests).toEqual([`GET ${RATINGS_PATH}/movies/8`]);
      expectWholeRead(searches, 1);
    });
  });

  describe('with a term', () => {
    it.each([
      { term: 'silo', types: ['show', 'season', 'episode'] },
      { term: 'season 1', types: ['season'] },
      { term: 'heretic', types: ['movie'] },
    ])(
      'should show and count the ratings of titles that hold "$term"',
      async ({ term, types }) => {
        const { reading } = await renderStore(ratingsItems({ term }).store);

        const ready = await nextOf(statusOf(reading), 'ready');

        expect(ready.data.map((row) => row.entry.type)).toEqual(types);
        expect(await readingOf(reading, 'itemCount')).toBe(types.length);
      },
    );

    it('should hide among the matches', async () => {
      serveTwoPages({
        url: USER_RATINGS_URL,
        first: [ratedMovie(HERETIC.id)],
        second: [ratedMovie(9001)],
      });
      const { reading } = await renderStore(
        ratingsItems({ ...HIDES_WATCHED, term: 'heretic' }).store,
      );

      const ready = await nextOf(statusOf(reading), 'ready');

      expect(ready.data.map((row) => row.card.target.id)).toEqual([9001]);
      expect(await readingOf(reading, 'itemCount')).toBe(1);
    });
  });
});
