import type { ListTypeSegment } from '$lib/features/lists/toListTypeSegment.ts';
import { defineInfiniteQuery } from '$lib/features/query/defineQuery.ts';
import { extractPageMeta } from '$lib/requests/_internal/extractPageMeta.ts';
import { mapToMovieEntry } from '$lib/requests/_internal/mapToMovieEntry.ts';
import { mapToShowEntry } from '$lib/requests/_internal/mapToShowEntry.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import {
  type FavoritedEntry,
  FavoritedEntrySchema,
} from '$lib/requests/models/FavoritedEntry.ts';
import type { FilterParams } from '$lib/requests/models/FilterParams.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { PaginatableSchemaFactory } from '$lib/requests/models/Paginatable.ts';
import type { PaginationParams } from '$lib/requests/models/PaginationParams.ts';
import type { SortBy } from '$lib/models/SortBy.ts';
import type { SortDirection } from '$lib/requests/models/SortDirection.ts';
import { LIST_PAGE_SIZE } from '$lib/utils/LIST_PAGE_SIZE.ts';
import { time } from '$lib/utils/timing/time.ts';
import type { FavoriteMovieResponse, FavoriteShowResponse } from '@trakt/api';
import { getGlobalFilterDependencies } from '$lib/requests/_internal/getGlobalFilterDependencies.ts';

export type FavoritesType = ListTypeSegment<'favorites'>;

type FavoriteMediaParams =
  & {
    slug: string;
    type?: FavoritesType;
    sortBy?: SortBy;
    sortHow?: SortDirection;
  }
  & Pick<PaginationParams, 'page'>
  & ApiParams
  & FilterParams;

const favoritedMediaRequest = (
  {
    fetch,
    slug,
    type = 'all',
    page,
    filter,
    sortBy = 'rank',
    sortHow = 'asc',
  }: FavoriteMediaParams,
) =>
  api({ fetch })
    .users
    .favorites
    .typedSorted({
      params: {
        id: slug,
        type,
        sort_by: sortBy,
        sort_how: sortHow,
      },
      query: {
        extended: 'full,images,colors',
        page,
        limit: LIST_PAGE_SIZE,
        ...filter,
      },
    });

function mapToFavoriteMovie(
  entry: FavoriteMovieResponse,
): FavoritedEntry {
  return {
    key: `movie-${entry.movie.ids.trakt}`,
    favoritedAt: new Date(entry.listed_at),
    rank: entry.rank,
    item: mapToMovieEntry(entry.movie),
  };
}

function mapToFavoriteShow(
  entry: FavoriteShowResponse,
): FavoritedEntry {
  return {
    key: `show-${entry.show.ids.trakt}`,
    favoritedAt: new Date(entry.listed_at),
    rank: entry.rank,
    item: mapToShowEntry(entry.show),
  };
}

function mapToFavoriteEntry(
  entry: FavoriteMovieResponse | FavoriteShowResponse,
): FavoritedEntry {
  return 'movie' in entry
    ? mapToFavoriteMovie(entry)
    : mapToFavoriteShow(entry);
}

export const mediaFavoritesQuery = defineInfiniteQuery({
  key: 'mediaFavorites',
  invalidations: [
    InvalidateAction.Favorited('movie'),
    InvalidateAction.Favorited('show'),
  ],
  dependencies: (params) => [
    params.slug,
    params.type,
    params.page,
    params.sortBy,
    params.sortHow,
    ...getGlobalFilterDependencies(params.filter),
  ],
  request: favoritedMediaRequest,
  mapper: (response) => ({
    entries: response.body.map(mapToFavoriteEntry),
    page: extractPageMeta(response.headers),
  }),
  schema: PaginatableSchemaFactory(FavoritedEntrySchema),
  ttl: time.hours(1),
});
