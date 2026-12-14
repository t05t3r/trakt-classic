import { http, HttpResponse } from 'msw';

import { LIST_SEARCH_URL } from '$mocks/data/search/LIST_SEARCH_URL.ts';
import { MEDIA_SEARCH_URL } from '$mocks/data/search/MEDIA_SEARCH_URL.ts';
import { ListSearchResponseMock } from '$mocks/data/search/response/ListSearchResponseMock.ts';
import { SearchHereticResponseMock } from '$mocks/data/search/response/SearchHereticResponseMock.ts';
import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';

export const search = [
  http.get(LIST_SEARCH_URL, () => HttpResponse.json(ListSearchResponseMock)),
  http.get(
    MEDIA_SEARCH_URL,
    ({ request }) => {
      const url = new URL(request.url);
      const searchQuery = url.searchParams.get('query');

      if (
        searchQuery?.toLowerCase() ===
          MovieHereticResponseMock.title.toLowerCase()
      ) {
        return HttpResponse.json(SearchHereticResponseMock);
      }

      return new HttpResponse(null, {
        status: 200,
      });
    },
  ),
];
