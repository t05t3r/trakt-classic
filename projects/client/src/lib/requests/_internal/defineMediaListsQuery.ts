import { defineQuery } from '$lib/features/query/defineQuery.ts';
import type { Dependency } from '$lib/features/query/models/Dependency.ts';
import { mapToMediaListSummary } from '$lib/requests/_internal/mapToMediaListSummary.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { ListsType } from '$lib/requests/models/ListsType.ts';
import { MediaListSummarySchema } from '$lib/requests/models/MediaListSummary.ts';
import type { RowsResponse } from '$lib/requests/models/RowsResponse.ts';
import { time } from '$lib/utils/timing/time.ts';
import type { ListResponse } from '@trakt/api';

// Three personal lists; official lists at the page size the API defaults to.
const PERSONAL_LISTS_LIMIT = 3;
const OFFICIAL_LISTS_LIMIT = 100;

export type MediaListsParams = { slug: string; type: ListsType } & ApiParams;

function toListsPath({ slug, type }: MediaListsParams) {
  return { id: slug, type, sort: 'popular' } as const;
}

function toListsQuery({ type }: MediaListsParams) {
  return {
    extended: 'images',
    page: 1,
    limit: type === 'personal' ? PERSONAL_LISTS_LIMIT : OFFICIAL_LISTS_LIMIT,
  } as const;
}

type MediaListsRouteProps<TParams> = {
  client: ReturnType<typeof api>;
  params: TParams;
  path: ReturnType<typeof toListsPath>;
  query: ReturnType<typeof toListsQuery>;
};

type DefineMediaListsQueryProps<TParams extends MediaListsParams> = {
  key: string;
  dependencies: (params: TParams) => Dependency[];
  route: (
    props: MediaListsRouteProps<TParams>,
  ) => Promise<RowsResponse<ListResponse>>;
};

export function defineMediaListsQuery<TParams extends MediaListsParams>(
  { key, dependencies, route }: DefineMediaListsQueryProps<TParams>,
) {
  return defineQuery({
    key,
    invalidations: [InvalidateAction.Listed],
    dependencies: (params: TParams) => [
      params.slug,
      ...dependencies(params),
      params.type,
    ],
    request: (params: TParams) =>
      route({
        client: api({ fetch: params.fetch }),
        params,
        path: toListsPath(params),
        query: toListsQuery(params),
      }),
    mapper: (response) => response.body.map(mapToMediaListSummary),
    schema: MediaListSummarySchema.array(),
    ttl: time.minutes(30),
  });
}
