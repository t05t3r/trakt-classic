import type { ListTypeSegment } from '$lib/features/lists/toListTypeSegment.ts';
import { defineInfiniteQuery } from '$lib/features/query/defineQuery.ts';
import { extractPageMeta } from '$lib/requests/_internal/extractPageMeta.ts';
import { getGlobalFilterDependencies } from '$lib/requests/_internal/getGlobalFilterDependencies.ts';
import { LIST_TTL } from '$lib/requests/_internal/LIST_TTL.ts';
import {
  toTypedSortedArgs,
  type TypedSortedParams,
} from '$lib/requests/_internal/toTypedSortedArgs.ts';
import { mapToListItems } from '$lib/requests/_internal/mapToListItems.ts';
import { WATCHLIST_INVALIDATIONS } from '$lib/requests/_internal/WATCHLIST_INVALIDATIONS.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { PaginatableSchemaFactory } from '$lib/requests/models/Paginatable.ts';
import { ListItemSchema } from '$lib/requests/models/ListItem.ts';

export type WatchlistType = ListTypeSegment<'watchlist'>;

type WatchlistParams = TypedSortedParams<WatchlistType> & ApiParams;

const watchlistRequest = ({ fetch, ...params }: WatchlistParams) =>
  api({ fetch })
    .users
    .watchlist
    .typedSorted(toTypedSortedArgs({ id: 'me' }, params));

export const watchlistQuery = defineInfiniteQuery({
  key: 'watchlist',
  invalidations: WATCHLIST_INVALIDATIONS,
  dependencies: (
    params: WatchlistParams,
  ) => [
    params.type,
    params.sortBy,
    params.sortHow,
    params.page,
    params.limit,
    ...getGlobalFilterDependencies(params.filter),
  ],
  request: watchlistRequest,
  mapper: (response) => ({
    entries: mapToListItems(response.body),
    page: extractPageMeta(response.headers),
  }),
  schema: PaginatableSchemaFactory(ListItemSchema),
  ttl: LIST_TTL,
});
