import { defineInfiniteQuery } from '$lib/features/query/defineQuery.ts';
import { extractPageMeta } from '$lib/requests/_internal/extractPageMeta.ts';
import { getGlobalFilterDependencies } from '$lib/requests/_internal/getGlobalFilterDependencies.ts';
import { hasDateTime } from '$lib/requests/_internal/hasDateTime.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import type { DateRangeParams } from '$lib/requests/models/DateRangeParams.ts';
import type { FilterParams } from '$lib/requests/models/FilterParams.ts';
import type { InvalidateActionOptions } from '$lib/requests/models/InvalidateAction.ts';
import { PaginatableSchemaFactory } from '$lib/requests/models/Paginatable.ts';
import type { PaginationParams } from '$lib/requests/models/PaginationParams.ts';
import { time } from '$lib/utils/timing/time.ts';
import type { ZodType } from 'zod';

export type HistoryParams =
  & { slug: string }
  & ApiParams
  & DateRangeParams
  & PaginationParams
  & FilterParams;

function toHistoryQuery(
  { startDate, endDate, limit, page, filter }: HistoryParams,
) {
  return {
    extended: 'full,images' as const,
    start_at: startDate?.toISOString(),
    end_at: endDate?.toISOString(),
    limit,
    page,
    ...filter,
  };
}

type HistoryRoutes = ReturnType<typeof api>['users']['history'];

type FailureStatus = Exclude<
  Awaited<ReturnType<HistoryRoutes['all']>>['status'],
  200
>;

type HistoryResponse<TRow> =
  | { status: 200; body: TRow[]; headers: Headers }
  | { status: FailureStatus; body: unknown; headers: Headers };

type HistoryRouteProps = {
  history: HistoryRoutes;
  slug: string;
  itemId: number | undefined;
  query: ReturnType<typeof toHistoryQuery>;
};

type DefineHistoryQueryProps<
  TParams extends HistoryParams,
  TRow extends { watched_at: string | Nil },
  TEntry,
> = {
  key: string;
  invalidations: ReadonlyArray<InvalidateActionOptions>;
  itemId: (params: TParams) => number | undefined;
  route: (props: HistoryRouteProps) => Promise<HistoryResponse<TRow>>;
  mapEntries: (rows: TRow[]) => TEntry[];
  entrySchema: ZodType<TEntry>;
};

export function defineHistoryQuery<
  TParams extends HistoryParams,
  TRow extends { watched_at: string | Nil },
  TEntry,
>(
  { key, invalidations, itemId, route, mapEntries, entrySchema }:
    DefineHistoryQueryProps<TParams, TRow, TEntry>,
) {
  return defineInfiniteQuery({
    key,
    invalidations,
    dependencies: (params: TParams) => [
      params.startDate,
      params.endDate,
      params.limit,
      params.page,
      params.slug,
      itemId(params),
      ...getGlobalFilterDependencies(params.filter),
    ],
    request: (params: TParams) =>
      route({
        history: api({ fetch: params.fetch }).users.history,
        slug: params.slug,
        itemId: itemId(params),
        query: toHistoryQuery(params),
      }),
    mapper: (response) => ({
      entries: mapEntries(response.body.filter(hasDateTime('watched_at'))),
      page: extractPageMeta(response.headers),
    }),
    schema: PaginatableSchemaFactory(entrySchema),
    ttl: time.minutes(15),
  });
}
