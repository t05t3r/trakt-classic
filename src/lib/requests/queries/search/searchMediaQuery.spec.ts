import { SearchHereticMappedMock } from '#mocks/data/search/mapped/SearchHereticMappedMock.ts';
import { SearchSiloMappedMock } from '#mocks/data/search/mapped/SearchSiloMappedMock.ts';
import { MEDIA_HITS } from '#mocks/data/search/MEDIA_HITS.ts';
import { MEDIA_HITS_RESPONSE } from '#mocks/data/search/MEDIA_HITS_RESPONSE.ts';
import { SearchHereticResponseMock } from '#mocks/data/search/response/SearchHereticResponseMock.ts';
import { SearchSiloResponseMock } from '#mocks/data/search/response/SearchSiloResponseMock.ts';
import { SEARCH_URL } from '#mocks/data/search/SEARCH_URL.ts';
import { MovieHereticMappedMock } from '#mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { MovieHereticResponseMock } from '#mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import { describeSearchQuery } from '#test/beds/query/describeSearchQuery.ts';
import { readFetchedEntries } from '#test/beds/query/readFetchedEntries.ts';
import { servePaged } from '#test/beds/request/servePaged.ts';
import { describe, expect, it } from 'vitest';
import { searchMediaQuery } from './searchMediaQuery.ts';

describeSearchQuery({
  name: 'searchMediaQuery: Shows & Movies',
  query: (params) => searchMediaQuery({ type: 'media', ...params }),
  path: '/search/movie,show',
  response: MEDIA_HITS_RESPONSE,
  mapped: MEDIA_HITS,
});

describeSearchQuery({
  name: 'searchMediaQuery: Shows',
  query: (params) => searchMediaQuery({ type: 'shows', ...params }),
  path: '/search/show',
  response: SearchSiloResponseMock,
  mapped: SearchSiloMappedMock,
});

describeSearchQuery({
  name: 'searchMediaQuery: Movies',
  query: (params) => searchMediaQuery({ type: 'movies', ...params }),
  path: '/search/movie',
  response: SearchHereticResponseMock,
  mapped: SearchHereticMappedMock,
});

describe('searchMediaQuery', () => {
  it('should keep a released movie with no year and no genre', async () => {
    servePaged({
      url: SEARCH_URL,
      body: [
        {
          type: 'movie',
          score: 1,
          movie: {
            ...MovieHereticResponseMock,
            year: null,
            genres: ['tv-movie'],
          },
        },
      ],
    });

    const hits = await readFetchedEntries(
      searchMediaQuery({ query: 'heretic', type: 'movies', limit: 36 }),
    );

    expect(hits).toEqual([
      {
        type: 'movie',
        movie: { ...MovieHereticMappedMock, year: null, genres: [] },
      },
    ]);
  });

  it.each([
    ['media', 'shows'],
    ['media', 'movies'],
    ['shows', 'movies'],
  ] as const)('should cache %s and %s apart', (type, other) => {
    const params = { query: 'heretic', limit: 36 };

    expect(searchMediaQuery({ ...params, type }).queryKey).not.toEqual(
      searchMediaQuery({ ...params, type: other }).queryKey,
    );
  });
});
