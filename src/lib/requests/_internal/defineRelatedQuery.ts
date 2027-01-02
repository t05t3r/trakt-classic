import { defineQuery } from '#lib/features/query/defineQuery.ts';
import { RELATED_LIMIT } from '#lib/requests/RELATED_LIMIT.ts';
import { api, type ApiParams } from '#lib/requests/api.ts';
import type { RowsResponse } from '#lib/requests/models/RowsResponse.ts';
import { time } from '#lib/utils/timing/time.ts';
import type { ZodType } from 'zod';

type RelatedParams = { slug: string } & ApiParams;

const RELATED_QUERY = {
  extended: 'full,images',
  limit: RELATED_LIMIT,
  page: 1,
} as const;

type RelatedRouteProps = {
  client: ReturnType<typeof api>;
  path: { id: string };
  query: typeof RELATED_QUERY;
};

type DefineRelatedQueryProps<TRow, TEntry> = {
  key: string;
  route: (props: RelatedRouteProps) => Promise<RowsResponse<TRow>>;
  mapEntry: (row: TRow) => TEntry;
  entrySchema: ZodType<TEntry>;
};

export function defineRelatedQuery<TRow, TEntry>({
  key,
  route,
  mapEntry,
  entrySchema,
}: DefineRelatedQueryProps<TRow, TEntry>) {
  return defineQuery({
    key,
    invalidations: [],
    dependencies: (params: RelatedParams) => [params.slug],
    request: ({ fetch, slug }: RelatedParams) =>
      route({
        client: api({ fetch }),
        path: { id: slug },
        query: RELATED_QUERY,
      }),
    mapper: (response) => response.body.map(mapEntry),
    schema: entrySchema.array(),
    ttl: time.hours(12),
  });
}
