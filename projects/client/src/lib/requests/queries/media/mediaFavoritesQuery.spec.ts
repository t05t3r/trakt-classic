import { FavoritedMoviesMappedMock } from '$mocks/data/users/mapped/FavoritedMoviesMappedMock.ts';
import { FavoritedShowsMappedMock } from '$mocks/data/users/mapped/FavoritedShowsMappedMock.ts';
import { FavoritedMoviesResponseMock } from '$mocks/data/users/response/FavoritedMoviesResponseMock.ts';
import { FAVORITES_SEGMENTS } from '$mocks/data/users/FAVORITES_SEGMENTS.ts';
import { USER_FAVORITES_URL } from '$mocks/data/users/USER_FAVORITES_URL.ts';
import { createTestBedInfiniteQuery } from '$test/beds/query/createTestBedInfiniteQuery.ts';
import {
  describeListReadQuery,
  type ListReadParams,
} from '$test/beds/query/describeListReadQuery.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { toListReadArgs } from '$test/beds/query/toListReadArgs.ts';
import { mapToEntries } from '$test/beds/query/mapToEntries.ts';
import { describe, expect, it } from 'vitest';
import {
  type FavoritesType,
  mediaFavoritesQuery,
} from './mediaFavoritesQuery.ts';

type FavoritesParams = ListReadParams<FavoritesType>;

function favorites(params?: FavoritesParams) {
  return mediaFavoritesQuery({ slug: 'me', ...toListReadArgs(params) });
}

function readFavorites(params?: FavoritesParams) {
  return runQuery({
    factory: () => createTestBedInfiniteQuery(favorites(params)),
    mapper: mapToEntries,
  });
}

describeListReadQuery({
  name: 'mediaFavoritesQuery',
  list: 'favorites',
  segments: FAVORITES_SEGMENTS,
  query: favorites,
  url: USER_FAVORITES_URL,
  response: FavoritedMoviesResponseMock,
});

describe('mediaFavoritesQuery', () => {
  it('should map favorite movies and shows', async () => {
    expect(await readFavorites()).toEqual([
      ...FavoritedMoviesMappedMock,
      ...FavoritedShowsMappedMock,
    ]);
  });

  it.each(
    [
      ['movies', FavoritedMoviesMappedMock],
      ['shows', FavoritedShowsMappedMock],
    ] as const,
  )('should map the %s favorites', async (type, mapped) => {
    expect(await readFavorites({ type })).toEqual(mapped);
  });
});
