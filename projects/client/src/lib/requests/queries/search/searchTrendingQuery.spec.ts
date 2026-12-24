import type { MediaSearchType } from '$lib/requests/models/SearchType.ts';
import { time } from '$lib/utils/timing/time.ts';
import { SearchTrendingMoviesMappedMock } from '$mocks/data/search/mapped/SearchTrendingMoviesMappedMock.ts';
import { SearchTrendingShowsMappedMock } from '$mocks/data/search/mapped/SearchTrendingShowsMappedMock.ts';
import { SearchTrendingMoviesResponseMock } from '$mocks/data/search/response/SearchTrendingMoviesResponseMock.ts';
import { SearchTrendingShowsResponseMock } from '$mocks/data/search/response/SearchTrendingShowsResponseMock.ts';
import { SEARCH_TRENDING_MOVIES_URL } from '$mocks/data/search/SEARCH_TRENDING_MOVIES_URL.ts';
import { SEARCH_TRENDING_SHOWS_URL } from '$mocks/data/search/SEARCH_TRENDING_SHOWS_URL.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { describe, expect, it } from 'vitest';
import { searchTrendingQuery } from './searchTrendingQuery.ts';

const [HERETIC, MATRIX] = SearchTrendingMoviesMappedMock;
const [SILO, DEVS] = SearchTrendingShowsMappedMock;

const readTrending = (type: MediaSearchType, limit = 5) =>
  readFetchedData(searchTrendingQuery({ type, limit }));

describe('searchTrendingQuery', () => {
  it.each(
    [
      ['shows', SearchTrendingShowsMappedMock],
      ['movies', SearchTrendingMoviesMappedMock],
    ] as const,
  )('should map the most searched %s', async (type, mapped) => {
    expect(await readTrending(type)).toEqual(mapped);
  });

  it('should merge the most searched shows and movies by their search count', async () => {
    expect(await readTrending('media')).toEqual([HERETIC, SILO, MATRIX, DEVS]);
  });

  it('should cut the merged rows to the limit', async () => {
    expect(await readTrending('media', 3)).toEqual([HERETIC, SILO, MATRIX]);
  });

  it('should skip a row whose show or movie is missing before the cut', async () => {
    const withoutItem = (row: { type: 'movie' | 'show' }) => ({
      ...row,
      count: 9000,
      [row.type]: null,
    });
    recordSearches(
      SEARCH_TRENDING_SHOWS_URL,
      SearchTrendingShowsResponseMock.map(withoutItem),
    );
    recordSearches(SEARCH_TRENDING_MOVIES_URL, [
      ...SearchTrendingMoviesResponseMock.map(withoutItem),
      ...SearchTrendingMoviesResponseMock,
    ]);

    expect(await readTrending('media', 1)).toEqual([HERETIC]);
  });

  it.each(
    [
      {
        type: 'media',
        paths: [
          'GET /search/recent_by_id/global/movies',
          'GET /search/recent_by_id/global/shows',
        ],
      },
      { type: 'shows', paths: ['GET /search/recent_by_id/global/shows'] },
      { type: 'movies', paths: ['GET /search/recent_by_id/global/movies'] },
    ] as const,
  )('should send one request per API type of $type', async ({
    type,
    paths,
  }) => {
    const requests = await captureRequests(() => readTrending(type), {
      pathIncludes: '/search/',
    });

    expect(requests.toSorted()).toEqual(paths);
  });

  it('should ask for the first rows, full items with images', async () => {
    const searches = [
      recordSearches(SEARCH_TRENDING_SHOWS_URL, []),
      recordSearches(SEARCH_TRENDING_MOVIES_URL, []),
    ];

    await readTrending('media');

    const params = { extended: 'full,images', page: '1', limit: '5' };
    expect(
      searches.flat().map((search) => Object.fromEntries(search)),
    ).toEqual([params, params]);
  });

  it.each(
    [
      ['another type', { type: 'shows', limit: 5 }],
      ['another limit', { type: 'media', limit: 10 }],
    ] as const,
  )('should cache %s apart', (_, params) => {
    expect(searchTrendingQuery(params).queryKey).not.toEqual(
      searchTrendingQuery({ type: 'media', limit: 5 }).queryKey,
    );
  });

  it('should keep its data fresh for 3 hours', () => {
    expect(searchTrendingQuery({ type: 'media', limit: 5 }).staleTime)
      .toBe(time.hours(3));
  });
});
