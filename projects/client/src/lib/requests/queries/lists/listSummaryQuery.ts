import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { getListDependencies } from '$lib/requests/_internal/getListDependencies.ts';
import { LIST_TTL } from '$lib/requests/_internal/LIST_TTL.ts';
import { mapToMediaListSummary } from '$lib/requests/_internal/mapToMediaListSummary.ts';
import { requestCollaborationLists } from '$lib/requests/_internal/requestCollaborationLists.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type {
  ListSummaryRef,
  PersonalListRef,
} from '$lib/requests/models/ListRef.ts';
import { MediaListSummarySchema } from '$lib/requests/models/MediaListSummary.ts';
import type { ListResponse } from '@trakt/api';

type ListSummaryParams = { list: ListSummaryRef } & ApiParams;
type PersonalSummaryParams = { list: PersonalListRef } & ApiParams;

const QUERY = { extended: 'images' } as const;

// By slug first, since a slug may be all digits, as an id is.
const findSharedList = (
  lists: ReadonlyArray<ListResponse>,
  { user, slug }: PersonalListRef,
) => {
  const owned = lists.filter((entry) => entry.user.ids.slug === user);

  return owned.find(({ ids }) => ids.slug === slug) ??
    owned.find(({ ids }) => String(ids.trakt) === slug);
};

const personalSummaryRequest = async (
  { fetch, list }: PersonalSummaryParams,
) => {
  const summary = await api({ fetch }).users.lists.list.summary({
    params: { id: list.user, list_id: list.slug },
    query: QUERY,
  });
  if (summary.status !== 204) return summary;

  // Trakt answers a private List's collaborator with a 204, as it does a stranger.
  const collaborations = await requestCollaborationLists({ fetch });
  if (collaborations.status !== 200) return collaborations;

  const shared = findSharedList(collaborations.body, list);
  return shared ? { ...collaborations, body: shared } : summary;
};

const listSummaryRequest = ({ fetch, list }: ListSummaryParams) => {
  if (list.kind === 'personal') return personalSummaryRequest({ fetch, list });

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
