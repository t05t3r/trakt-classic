import { defineInfiniteQuery } from '$lib/features/query/defineQuery.ts';
import { WATCHLISTED_INVALIDATIONS } from '$lib/requests/_internal/WATCHLISTED_INVALIDATIONS.ts';
import { getGlobalFilterDependencies } from '$lib/requests/_internal/getGlobalFilterDependencies.ts';
import { getListItemsInvalidations } from '$lib/requests/_internal/getListItemsInvalidations.ts';
import { getListDependencies } from '$lib/requests/_internal/getListDependencies.ts';
import { LIST_TTL } from '$lib/requests/_internal/LIST_TTL.ts';
import {
  mapToTargetId,
  TargetItemSchema,
} from '$lib/requests/_internal/mapToTargetId.ts';
import { requestListItems } from '$lib/requests/_internal/requestListItems.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { MAX_PAGE_LIMIT } from '$lib/requests/MAX_PAGE_LIMIT.ts';
import type { FilterParams } from '$lib/requests/models/FilterParams.ts';
import type { ListRef } from '$lib/requests/models/ListRef.ts';
import { PaginatableSchemaFactory } from '$lib/requests/models/Paginatable.ts';
import type { PaginationParams } from '$lib/requests/models/PaginationParams.ts';
import { TargetIdSchema } from '$lib/requests/models/TargetId.ts';
import { z } from 'zod';
import type { ListItemsType } from './listItemsQuery.ts';

type ListGenreCountParams =
  & { list?: ListRef; type?: ListItemsType }
  & Pick<PaginationParams, 'page'>
  & ApiParams
  & FilterParams;

const listGenreCountRequest = (
  { fetch, list, type = 'all', page = 1, filter }: ListGenreCountParams,
) => {
  const args = {
    params: { type, sort_by: 'rank', sort_how: 'asc' },
    query: { page, limit: MAX_PAGE_LIMIT, ...filter },
  } as const;

  if (!list) {
    return api({ fetch }).users.watchlist.typedSorted({
      ...args,
      params: { ...args.params, id: 'me' },
    });
  }

  return requestListItems({ fetch, list, ...args });
};

function toInvalidations(list: ListRef | undefined) {
  if (!list) return WATCHLISTED_INVALIDATIONS;

  return getListItemsInvalidations(list);
}

export const listGenreCountQuery = defineInfiniteQuery({
  key: 'listGenreCount',
  invalidations: ({ list }) => toInvalidations(list),
  dependencies: (params) => [
    ...getListDependencies(params.list),
    params.type,
    params.page,
    ...getGlobalFilterDependencies(params.filter),
  ],
  request: listGenreCountRequest,
  mapper: (response, { page = 1 }) => {
    const entries = z.array(TargetItemSchema).parse(response.body).map(
      mapToTargetId,
    );

    // Under a genre filter both page headers count the whole List or watchlist, so paging ends at an empty page.
    return { entries, page: { type: 'infinite' as const, current: page } };
  },
  schema: PaginatableSchemaFactory(TargetIdSchema),
  ttl: LIST_TTL,
  enabled: (params) => Boolean(params.filter?.genres),
});
