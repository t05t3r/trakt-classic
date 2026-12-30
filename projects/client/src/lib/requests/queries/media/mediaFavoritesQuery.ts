import type { ListTypeSegment } from '$lib/features/lists/toListTypeSegment.ts';
import { defineInfiniteQuery } from '$lib/features/query/defineQuery.ts';
import { extractPageMeta } from '$lib/requests/_internal/extractPageMeta.ts';
import { LIST_TTL } from '$lib/requests/_internal/LIST_TTL.ts';
import { mapToMovieEntry } from '$lib/requests/_internal/mapToMovieEntry.ts';
import { mapToShowEntry } from '$lib/requests/_internal/mapToShowEntry.ts';
import {
  toTypedSortedArgs,
  type TypedSortedParams,
} from '$lib/requests/_internal/toTypedSortedArgs.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import {
  type FavoritedEntry,
  FavoritedEntrySchema,
} from '$lib/requests/models/FavoritedEntry.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { PaginatableSchemaFactory } from '$lib/requests/models/Paginatable.ts';
import { toTitleKey } from '$lib/requests/toTitleKey.ts';
import type { FavoriteMovieResponse, FavoriteShowResponse } from '@trakt/api';
import { getGlobalFilterDependencies } from '$lib/requests/_internal/getGlobalFilterDependencies.ts';

export type FavoritesType = ListTypeSegment<'favorites'>;

type FavoriteMediaParams =
  & { slug: string }
  & TypedSortedParams<FavoritesType>
  & ApiParams;

const favoritedMediaRequest = (
  { fetch, slug, ...params }: FavoriteMediaParams,
) =>
  api({ fetch })
    .users
    .favorites
    .typedSorted(toTypedSortedArgs({ id: slug }, params));

function mapToFavoriteMovie(
  entry: FavoriteMovieResponse,
): FavoritedEntry {
  return {
    key: toTitleKey({ type: 'movie', id: entry.movie.ids.trakt }),
    favoritedAt: new Date(entry.listed_at),
    rank: entry.rank,
    item: mapToMovieEntry(entry.movie),
  };
}

function mapToFavoriteShow(
  entry: FavoriteShowResponse,
): FavoritedEntry {
  return {
    key: toTitleKey({ type: 'show', id: entry.show.ids.trakt }),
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
    params.limit,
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
  ttl: LIST_TTL,
});
