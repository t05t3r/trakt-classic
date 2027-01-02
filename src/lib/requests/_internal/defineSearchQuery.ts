import { defineInfiniteQuery } from '#lib/features/query/defineQuery.ts';
import { extractPageMeta } from '#lib/requests/_internal/extractPageMeta.ts';
import { api, type ApiParams } from '#lib/requests/api.ts';
import { PaginatableSchemaFactory } from '#lib/requests/models/Paginatable.ts';
import type { PaginationParams } from '#lib/requests/models/PaginationParams.ts';
import { time } from '#lib/utils/timing/time.ts';
import type { SearchResultResponse } from '@trakt/api';
import type { ZodType } from 'zod';

export type SearchQueryParams =
  & { query: string }
  & PaginationParams
  & ApiParams;

type SearchApiType = 'movie,show' | 'movie' | 'show' | 'person' | 'list';

type DefineSearchQueryProps<TEntry, TParams> = {
  key: string;
  apiType: (params: TParams) => SearchApiType;
  mapHit: (row: SearchResultResponse) => TEntry | undefined;
  entrySchema: ZodType<TEntry>;
};

const inFlight = new Map<string, AbortController>();

// Aborts the last read under the same id, and gives the new one its signal.
function supersede(id: string): AbortSignal {
  inFlight.get(id)?.abort();

  const controller = new AbortController();
  inFlight.set(id, controller);
  return controller.signal;
}

export function defineSearchQuery<
  TEntry,
  TParams extends SearchQueryParams = SearchQueryParams,
>({ key, apiType, mapHit, entrySchema }: DefineSearchQueryProps<
  TEntry,
  TParams
>) {
  return defineInfiniteQuery({
    key,
    invalidations: [],
    dependencies: (params: TParams) => [
      params.query,
      apiType(params),
      params.page,
      params.limit,
    ],
    request: (params: TParams) => {
      const { fetch, query, page, limit } = params;
      const type = apiType(params);

      return api({
        fetch,
        // The limit keeps the panel's read from aborting the results page's.
        signal: supersede(`${type}/${limit}`),
      }).search.query({
        params: { type },
        query: { query, page, limit, extended: 'full,images' },
      });
    },
    mapper: (response) => ({
      entries: response.body
        .map(mapHit)
        .filter((entry) => entry !== undefined),
      page: extractPageMeta(response.headers),
    }),
    schema: PaginatableSchemaFactory(entrySchema),
    ttl: time.minutes(30),
    retry: 0,
  });
}
