import { defineInfiniteQuery } from '$lib/features/query/defineQuery.ts';
import { extractPageMeta } from '$lib/requests/_internal/extractPageMeta.ts';
import { getListDependencies } from '$lib/requests/_internal/getListDependencies.ts';
import {
  mapToTargetId,
  TargetItemSchema,
} from '$lib/requests/_internal/mapToTargetId.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { MAX_PAGE_LIMIT } from '$lib/requests/MAX_PAGE_LIMIT.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { PersonalListRef } from '$lib/requests/models/ListRef.ts';
import { PaginatableSchemaFactory } from '$lib/requests/models/Paginatable.ts';
import type { PaginationParams } from '$lib/requests/models/PaginationParams.ts';
import { TargetIdSchema } from '$lib/requests/models/TargetId.ts';
import { time } from '$lib/utils/timing/time.ts';
import { z } from 'zod';

type ListItemIdsParams =
  & { list: PersonalListRef }
  & Pick<PaginationParams, 'page'>
  & ApiParams;

const listItemIdsRequest = (
  { fetch, list, page = 1 }: ListItemIdsParams,
) =>
  api({ fetch }).users.lists.list.items.all({
    params: { id: list.user, list_id: list.slug },
    query: { page, limit: MAX_PAGE_LIMIT },
  });

export const listItemIdsQuery = defineInfiniteQuery({
  key: 'listItemIds',
  invalidations: ({ list }) => [InvalidateAction.ListedIn(list.slug)],
  dependencies: (params) => [...getListDependencies(params.list), params.page],
  request: listItemIdsRequest,
  mapper: (response) => ({
    entries: z.array(TargetItemSchema).parse(response.body).map(
      mapToTargetId,
    ),
    page: extractPageMeta(response.headers),
  }),
  schema: PaginatableSchemaFactory(TargetIdSchema),
  ttl: time.hours(3),
});
