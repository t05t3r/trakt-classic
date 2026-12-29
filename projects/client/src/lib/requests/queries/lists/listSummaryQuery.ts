import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { getListDependencies } from '$lib/requests/_internal/getListDependencies.ts';
import { LIST_TTL } from '$lib/requests/_internal/LIST_TTL.ts';
import { mapToMediaListSummary } from '$lib/requests/_internal/mapToMediaListSummary.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { ListSummaryRef } from '$lib/requests/models/ListRef.ts';
import { MediaListSummarySchema } from '$lib/requests/models/MediaListSummary.ts';

type ListSummaryParams = { list: ListSummaryRef } & ApiParams;

const QUERY = { extended: 'images' } as const;

const listSummaryRequest = ({ fetch, list }: ListSummaryParams) => {
  if (list.kind === 'personal') {
    return api({ fetch }).users.lists.list.summary({
      params: { id: list.user, list_id: list.slug },
      query: QUERY,
    });
  }

  return api({ fetch }).lists.summary({
    params: { id: `${list.id}` },
    query: QUERY,
  });
};

export const listSummaryQuery = defineQuery({
  key: 'listSummary',
  invalidations: ({ list }) =>
    list.kind === 'personal'
      ? [InvalidateAction.List.Edited, InvalidateAction.Listed]
      : [],
  dependencies: ({ list }) => getListDependencies(list),
  request: listSummaryRequest,
  mapper: (response) => mapToMediaListSummary(response.body),
  schema: MediaListSummarySchema.nullable(),
  ttl: LIST_TTL,
});
