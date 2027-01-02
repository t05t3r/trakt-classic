import { useHideRecommendation } from '$lib/features/media-actions/stores/useHideRecommendation.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { HERETIC_HIDE_TARGET } from '$mocks/data/media-actions/HERETIC_HIDE_TARGET.ts';
import { SILO_HIDE_TARGET } from '$mocks/data/media-actions/SILO_HIDE_TARGET.ts';
import { RecommendedMoviesMappedMock } from '$mocks/data/recommendations/mapped/RecommendedMoviesMappedMock.ts';
import { RecommendedShowsMappedMock } from '$mocks/data/recommendations/mapped/RecommendedShowsMappedMock.ts';
import { MOVIE_ONE_HIDE_URL } from '$mocks/data/recommendations/MOVIE_ONE_HIDE_URL.ts';
import { RECOMMENDED_MOVIES_URL } from '$mocks/data/recommendations/RECOMMENDED_MOVIES_URL.ts';
import { RECOMMENDED_SHOWS_URL } from '$mocks/data/recommendations/RECOMMENDED_SHOWS_URL.ts';
import { RecommendedShowsResponseMock } from '$mocks/data/recommendations/response/RecommendedShowsResponseMock.ts';
import { server } from '$mocks/server.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { holdHide } from '$test/beds/request/holdHide.ts';
import { recommendedMovies } from '$test/beds/request/recommendedMovies.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { useRecommendationCards } from './useRecommendationCards.ts';

describe('store: useRecommendationCards', () => {
  it.each([
    {
      type: 'movie' as const,
      entry: RecommendedMoviesMappedMock.at(0),
      media: { type: 'movie', title: 'Heretic', year: 2024 },
      href: '/movies/heretic-2024',
      hide: HERETIC_HIDE_TARGET,
    },
    {
      type: 'show' as const,
      entry: RecommendedShowsMappedMock.at(0),
      media: { type: 'show', title: 'Silo', year: 2023 },
      href: '/shows/silo',
      hide: SILO_HIDE_TARGET,
    },
  ])(
    'should give each recommended $type its entry, an uncaptioned card and its hide target',
    async ({ type, entry, media, href, hide }) => {
      const status = await renderStore(() =>
        useRecommendationCards({ type, limit: 12, hidesWatched: false })
      );

      const { data } = await nextOf(status, 'ready');

      expect(data).toHaveLength(1);
      expect(data.at(0)?.entry).toEqual(entry);
      expect(data.at(0)?.card).toEqual(
        expect.objectContaining({ media, href, caption: undefined }),
      );
      expect(data.at(0)?.hide).toEqual(hide);
    },
  );

  it.each([
    { hidesWatched: false, ignoreWatched: null },
    { hidesWatched: true, ignoreWatched: 'true' },
  ])(
    'should ask for the limit given, with ignore_watched $ignoreWatched while hidesWatched is $hidesWatched',
    async ({ hidesWatched, ignoreWatched }) => {
      const searches = recordSearches(
        RECOMMENDED_SHOWS_URL,
        RecommendedShowsResponseMock,
      );
      const status = await renderStore(() =>
        useRecommendationCards({ type: 'show', limit: 38, hidesWatched })
      );

      await nextOf(status, 'ready');

      expect(
        searches.map((search) => [
          search.get('limit'),
          search.get('ignore_watched'),
        ]),
      ).toEqual([['38', ignoreWatched]]);
    },
  );

  it('should leave out a title at once while its hide is in flight', async () => {
    server.use(
      http.get(
        RECOMMENDED_MOVIES_URL,
        () => HttpResponse.json(recommendedMovies(2)),
      ),
    );
    const request = holdHide(MOVIE_ONE_HIDE_URL);
    const { status, hide } = await renderStore(() => ({
      status: useRecommendationCards({
        type: 'movie',
        limit: 12,
        hidesWatched: false,
      }),
      hide: useHideRecommendation().hide,
    }));
    const loaded = await nextOf(status, 'ready');

    void hide(assertDefined(loaded.data.at(0)).hide);
    await request.requested;
    const { data } = await nextOf(status, 'ready');

    expect(loaded.data.map(({ entry }) => entry.title)).toEqual([
      'Movie 1',
      'Movie 2',
    ]);
    expect(data.map(({ entry }) => entry.title)).toEqual(['Movie 2']);
  });

  it('should read empty when there is no recommendation', async () => {
    server.use(http.get(RECOMMENDED_MOVIES_URL, () => HttpResponse.json([])));
    const status = await renderStore(() =>
      useRecommendationCards({ type: 'movie', limit: 12, hidesWatched: false })
    );

    expect(await nextOf(status, 'empty')).toEqual({ kind: 'empty' });
  });
});
