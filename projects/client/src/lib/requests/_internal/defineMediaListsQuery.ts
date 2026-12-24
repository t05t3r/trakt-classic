import { defineQuery } from '$lib/features/query/defineQuery.ts';
import type { Dependency } from '$lib/features/query/models/Dependency.ts';
import { extractPageMeta } from '$lib/requests/_internal/extractPageMeta.ts';
import { mapToMediaListSummary } from '$lib/requests/_internal/mapToMediaListSummary.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { MediaListsSort } from '$lib/requests/models/MediaListsSort.ts';
import { MediaListSummarySchema } from '$lib/requests/models/MediaListSummary.ts';
import { PaginatableSchemaFactory } from '$lib/requests/models/Paginatable.ts';
import type { RowsResponse } from '$lib/requests/models/RowsResponse.ts';
import type { ApiListsType } from '$lib/requests/models/TitleListsType.ts';
import { time } from '$lib/utils/timing/time.ts';
import { DEFAULT_MEDIA_LISTS_SORT } from '$lib/utils/url/DEFAULT_MEDIA_LISTS_SORT.ts';
import type { ListResponse } from '@trakt/api';

// Without a limit: three personal lists; official or all lists at the page size the API defaults to.
const PERSONAL_LISTS_LIMIT = 3;
const OFFICIAL_OR_ALL_LISTS_LIMIT = 100;

export type MediaListsParams = {
  slug: string;
  type: ApiListsType;
  sort?: MediaListsSort;
  page?: number;
  limit?: number;
} & ApiParams;

function toListsPath(
  { slug, type, sort = DEFAULT_MEDIA_LISTS_SORT }: MediaListsParams,
) {
  return { id: slug, type, sort };
}

function toListsQuery({ type, page = 1, limit }: MediaListsParams) {
  return {
    extended: 'images',
    page,
    limit: limit ??
      (type === 'personal'
        ? PERSONAL_LISTS_LIMIT
        : OFFICIAL_OR_ALL_LISTS_LIMIT),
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
    dependencies: (params: TParams) => {
      const { sort } = toListsPath(params);
      const { page, limit } = toListsQuery(params);

      return [
        params.slug,
        ...dependencies(params),
        params.type,
        sort,
        page,
        limit,
      ];
    },
    request: (params: TParams) =>
      route({
        client: api({ fetch: params.fetch }),
        params,
        path: toListsPath(params),
        query: toListsQuery(params),
      }),
    mapper: (response) => ({
      entries: response.body.map(mapToMediaListSummary),
      page: extractPageMeta(response.headers),
    }),
    schema: PaginatableSchemaFactory(MediaListSummarySchema),
    ttl: time.minutes(30),
  });
}
