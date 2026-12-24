import { http, HttpResponse } from 'msw';

import { LIST_SEARCH_URL } from '$mocks/data/search/LIST_SEARCH_URL.ts';
import { ListSearchResponseMock } from '$mocks/data/search/response/ListSearchResponseMock.ts';
import { SearchTrendingMoviesResponseMock } from '$mocks/data/search/response/SearchTrendingMoviesResponseMock.ts';
import { SearchTrendingShowsResponseMock } from '$mocks/data/search/response/SearchTrendingShowsResponseMock.ts';
import { SEARCH_TRENDING_MOVIES_URL } from '$mocks/data/search/SEARCH_TRENDING_MOVIES_URL.ts';
import { SEARCH_TRENDING_SHOWS_URL } from '$mocks/data/search/SEARCH_TRENDING_SHOWS_URL.ts';
import { SEARCH_URL } from '$mocks/data/search/SEARCH_URL.ts';

export const search = [
  http.get(LIST_SEARCH_URL, () => HttpResponse.json(ListSearchResponseMock)),
  http.get(
    SEARCH_TRENDING_MOVIES_URL,
    () => HttpResponse.json(SearchTrendingMoviesResponseMock),
  ),
  http.get(
    SEARCH_TRENDING_SHOWS_URL,
    () => HttpResponse.json(SearchTrendingShowsResponseMock),
  ),
  // Matches every other search path too, so it stays last.
  http.get(SEARCH_URL, () => HttpResponse.json([])),
];
