import { HERETIC_ALL_LISTS_URL } from '$mocks/data/movies/HERETIC_ALL_LISTS_URL.ts';
import { http, HttpResponse } from 'msw';
import { pageHeaders } from '$mocks/pageHeaders.ts';
import { MOVIE_TRENDING_URL } from '$mocks/data/movies/MOVIE_TRENDING_URL.ts';
import { MOVIE_TRENDING_USER_COUNT } from '$mocks/data/movies/MOVIE_TRENDING_USER_COUNT.ts';
import { MOVIE_POPULAR_URL } from '$mocks/data/movies/MOVIE_POPULAR_URL.ts';
import { MOVIE_ANTICIPATED_URL } from '$mocks/data/movies/MOVIE_ANTICIPATED_URL.ts';
import { MOVIE_BOX_OFFICE_URL } from '$mocks/data/movies/MOVIE_BOX_OFFICE_URL.ts';
import { MOVIE_WATCHED_URL } from '$mocks/data/movies/MOVIE_WATCHED_URL.ts';
import { MOVIE_FAVORITED_URL } from '$mocks/data/movies/MOVIE_FAVORITED_URL.ts';
import { WATCHLIST_MOVIE_ROW } from '$mocks/data/sync/WATCHLIST_MOVIE_ROW.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { MoviesTrendingResponseMock } from '$mocks/data/movies/response/MoviesTrendingResponseMock.ts';
import { MoviesPopularResponseMock } from '$mocks/data/movies/response/MoviesPopularResponseMock.ts';
import { MoviesAnticipatedResponseMock } from '$mocks/data/movies/response/MoviesAnticipatedResponseMock.ts';
import { MoviesBoxOfficeResponseMock } from '$mocks/data/movies/response/MoviesBoxOfficeResponseMock.ts';
import { MoviesWatchedResponseMock } from '$mocks/data/movies/response/MoviesWatchedResponseMock.ts';
import { MoviesFavoritedResponseMock } from '$mocks/data/movies/response/MoviesFavoritedResponseMock.ts';

import { HERETIC_COMMENTS_URL } from '$mocks/data/movies/HERETIC_COMMENTS_URL.ts';
import { OfficialListsResponseMock } from '$mocks/data/lists/response/OfficialListsResponseMock.ts';
import { MovieHereticCommentsResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticCommentsResponseMock.ts';
import { MovieHereticReleasesResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticReleasesResponseMock.ts';
import { HereticListsResponseMock } from '$mocks/data/summary/movies/heretic/response/HereticListsResponseMock.ts';
import { MovieHereticPeopleResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticPeopleResponseMock.ts';
import { MovieHereticRatingsResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticRatingsResponseMock.ts';
import { MovieHereticRelatedResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticRelatedResponseMock.ts';
import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import { MovieHereticStatsResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticStatsResponseMock.ts';
import { MovieStudiosResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieStudiosResponseMock.ts';

// No releases, so the movie's own date decides: every `movie-<n>` a spec builds,
// The Batman of the watchlist fixtures, and a planned movie of Matt Damon's credits.
const NO_RELEASE_PATHS = [
  'movie-:index',
  assertDefined(WATCHLIST_MOVIE_ROW.movie).ids.slug,
  'ocean-s-fourteen',
];

export const movies = [
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}`,
    () => {
      return HttpResponse.json(MovieHereticResponseMock);
    },
  ),
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}/ratings`,
    () => {
      return HttpResponse.json(MovieHereticRatingsResponseMock);
    },
  ),
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}/releases`,
    () => {
      return HttpResponse.json(MovieHereticReleasesResponseMock);
    },
  ),
  ...NO_RELEASE_PATHS.map((path) =>
    http.get(
      `http://localhost/movies/${path}/releases`,
      () => HttpResponse.json([]),
    )
  ),
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}/stats`,
    () => {
      return HttpResponse.json(MovieHereticStatsResponseMock);
    },
  ),
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}/studios`,
    () => {
      return HttpResponse.json(MovieStudiosResponseMock);
    },
  ),
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}/people`,
    () => {
      return HttpResponse.json(MovieHereticPeopleResponseMock);
    },
  ),
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}/related*`,
    () => {
      return HttpResponse.json(MovieHereticRelatedResponseMock);
    },
  ),
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}/lists/personal/popular*`,
    () => {
      return HttpResponse.json(HereticListsResponseMock);
    },
  ),
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}/lists/official/popular*`,
    () => {
      return HttpResponse.json(OfficialListsResponseMock);
    },
  ),
  http.get(
    `${HERETIC_ALL_LISTS_URL}*`,
    () => {
      return HttpResponse.json(HereticListsResponseMock);
    },
  ),
  http.get(
    `${HERETIC_COMMENTS_URL}/:sort`,
    () =>
      HttpResponse.json(MovieHereticCommentsResponseMock, {
        headers: pageHeaders(),
      }),
  ),
  http.get(
    MOVIE_TRENDING_URL,
    () =>
      HttpResponse.json(MoviesTrendingResponseMock, {
        headers: pageHeaders({ trendingUserCount: MOVIE_TRENDING_USER_COUNT }),
      }),
  ),
  http.get(
    MOVIE_POPULAR_URL,
    () =>
      HttpResponse.json(MoviesPopularResponseMock, { headers: pageHeaders() }),
  ),
  http.get(
    MOVIE_ANTICIPATED_URL,
    () =>
      HttpResponse.json(MoviesAnticipatedResponseMock, {
        headers: pageHeaders(),
      }),
  ),
  http.get(
    MOVIE_WATCHED_URL,
    () =>
      HttpResponse.json(MoviesWatchedResponseMock, { headers: pageHeaders() }),
  ),
  http.get(
    MOVIE_FAVORITED_URL,
    () =>
      HttpResponse.json(MoviesFavoritedResponseMock, {
        headers: pageHeaders(),
      }),
  ),
  http.get(
    MOVIE_BOX_OFFICE_URL,
    () => HttpResponse.json(MoviesBoxOfficeResponseMock),
  ),
];
