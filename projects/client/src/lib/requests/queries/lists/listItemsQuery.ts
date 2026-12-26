import type { LIST_TYPES } from '$lib/features/lists/LIST_TYPES.ts';
import type { ListTypeSegment } from '$lib/features/lists/toListTypeSegment.ts';
import { defineInfiniteQuery } from '$lib/features/query/defineQuery.ts';
import { extractPageMeta } from '$lib/requests/_internal/extractPageMeta.ts';
import { getGlobalFilterDependencies } from '$lib/requests/_internal/getGlobalFilterDependencies.ts';
import { getListItemsInvalidations } from '$lib/requests/_internal/getListItemsInvalidations.ts';
import { getListDependencies } from '$lib/requests/_internal/getListDependencies.ts';
import { LIST_TTL } from '$lib/requests/_internal/LIST_TTL.ts';
import { mapToListItems } from '$lib/requests/_internal/mapToListItems.ts';
import { requestListItems } from '$lib/requests/_internal/requestListItems.ts';
import {
  toTypedSortedArgs,
  type TypedSortedParams,
} from '$lib/requests/_internal/toTypedSortedArgs.ts';
import type { ApiParams } from '$lib/requests/api.ts';
import { ListItemSchema } from '$lib/requests/models/ListItem.ts';
import type { ListRef } from '$lib/requests/models/ListRef.ts';
import { PaginatableSchemaFactory } from '$lib/requests/models/Paginatable.ts';

export type ListItemsType = ListTypeSegment<keyof typeof LIST_TYPES>;

type ListItemsParams =
  & { list: ListRef }
  & TypedSortedParams<ListItemsType>
  & ApiParams;

const listItemsRequest = ({ fetch, list, ...params }: ListItemsParams) =>
  requestListItems({ fetch, list, ...toTypedSortedArgs({}, params) });

export const listItemsQuery = defineInfiniteQuery({
  key: 'listItems',
  invalidations: ({ list }) => getListItemsInvalidations(list),
  dependencies: (params) => [
    ...getListDependencies(params.list),
    params.type,
    params.sortBy,
    params.sortHow,
    params.page,
    params.limit,
    ...getGlobalFilterDependencies(params.filter),
  ],
  request: listItemsRequest,
  mapper: (response) => ({
    entries: mapToListItems(response.body),
    page: extractPageMeta(response.headers),
  }),
  schema: PaginatableSchemaFactory(ListItemSchema),
  ttl: LIST_TTL,
});
