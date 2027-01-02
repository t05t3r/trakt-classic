import { defineInfiniteQuery } from '$lib/features/query/defineQuery.ts';
import type { Dependency } from '$lib/features/query/models/Dependency.ts';
import { extractPageMeta } from '$lib/requests/_internal/extractPageMeta.ts';
import { getGlobalFilterDependencies } from '$lib/requests/_internal/getGlobalFilterDependencies.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import type { FilterParams } from '$lib/requests/models/FilterParams.ts';
import type { InvalidateActionOptions } from '$lib/requests/models/InvalidateAction.ts';
import { PaginatableSchemaFactory } from '$lib/requests/models/Paginatable.ts';
import type { PaginationParams } from '$lib/requests/models/PaginationParams.ts';
import type { RowsResponse } from '$lib/requests/models/RowsResponse.ts';
import { DISCOVER_PAGE_SIZE } from '$lib/utils/DISCOVER_PAGE_SIZE.ts';
import type { ZodType } from 'zod';

export type DiscoverListParams =
  & Pick<PaginationParams, 'page'>
  & ApiParams
  & Pick<FilterParams, 'filter'>;

function toDiscoverListQuery({ page, filter }: DiscoverListParams) {
  return {
    extended: 'full,images' as const,
    limit: DISCOVER_PAGE_SIZE,
    page,
    ...filter,
  };
}

type DiscoverListRouteProps<TParams> = {
  client: ReturnType<typeof api>;
  params: TParams;
  query: ReturnType<typeof toDiscoverListQuery>;
};

type DefineDiscoverListQueryProps<TRow, TEntry, TParams> = {
  key: string;
  invalidations: ReadonlyArray<InvalidateActionOptions>;
  ttl: number;
  dependencies?: (params: TParams) => Dependency[];
  route: (
    props: DiscoverListRouteProps<TParams>,
  ) => Promise<RowsResponse<TRow>>;
  mapEntry: (row: TRow) => TEntry;
  entrySchema: ZodType<TEntry>;
};

export function defineDiscoverListQuery<
  TRow,
  TEntry,
  TParams extends DiscoverListParams = DiscoverListParams,
>(
  {
    key,
    invalidations,
    ttl,
    dependencies = () => [],
    route,
    mapEntry,
    entrySchema,
  }: DefineDiscoverListQueryProps<TRow, TEntry, TParams>,
) {
  return defineInfiniteQuery({
    key,
    invalidations,
    dependencies: (params: TParams) => [
      params.page,
      ...getGlobalFilterDependencies(params.filter),
      ...dependencies(params),
    ],
    request: (params: TParams) =>
      route({
        client: api({ fetch: params.fetch }),
        params,
        query: toDiscoverListQuery(params),
      }),
    mapper: (response) => ({
      entries: response.body.map(mapEntry),
      page: extractPageMeta(response.headers),
    }),
    schema: PaginatableSchemaFactory(entrySchema),
    ttl,
  });
}
