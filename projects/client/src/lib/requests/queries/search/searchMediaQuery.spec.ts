import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { MEDIA_SEARCH_URL } from '$mocks/data/search/MEDIA_SEARCH_URL.ts';
import { SearchMediaMappedMock } from '$mocks/data/search/mapped/SearchMediaMappedMock.ts';
import { SearchHereticResponseMock } from '$mocks/data/search/response/SearchHereticResponseMock.ts';
import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import { server } from '$mocks/server.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { searchMediaQuery } from './searchMediaQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';

describe('searchMediaQuery', () => {
  it('should query for searched items', async () => {
    const result = await readFetchedData(searchMediaQuery({
      query: MovieHereticResponseMock.title,
      limit: 50,
    }));

    expect(result).to.deep.equal(SearchMediaMappedMock);
  });

  it('should drop a movie whose only genre is one the API schema lacks', async () => {
    server.use(
      http.get(MEDIA_SEARCH_URL, () =>
        HttpResponse.json([
          {
            ...assertDefined(SearchHereticResponseMock.at(0)),
            movie: { ...MovieHereticResponseMock, genres: ['tv-movie'] },
          },
          ...SearchHereticResponseMock,
        ])),
    );

    const result = await readFetchedData(searchMediaQuery({
      query: MovieHereticResponseMock.title,
      limit: 50,
    }));

    expect(result).to.deep.equal(SearchMediaMappedMock);
  });
});
