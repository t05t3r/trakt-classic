import { http, HttpResponse } from 'msw';
import { pageHeaders } from '$mocks/pageHeaders.ts';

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
    `${HERETIC_COMMENTS_URL}/:sort`,
    () =>
      HttpResponse.json(MovieHereticCommentsResponseMock, {
        headers: pageHeaders(),
      }),
  ),
];
