import { defineInfiniteQuery } from '$lib/features/query/defineQuery.ts';
import { extractPageMeta } from '$lib/requests/_internal/extractPageMeta.ts';
import { mapToMediaListSummary } from '$lib/requests/_internal/mapToMediaListSummary.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { MediaListSummarySchema } from '$lib/requests/models/MediaListSummary.ts';
import { PaginatableSchemaFactory } from '$lib/requests/models/Paginatable.ts';
import type { PaginationParams } from '$lib/requests/models/PaginationParams.ts';
import type { ApiListsType } from '$lib/requests/models/TitleListsType.ts';
import { time } from '$lib/utils/timing/time.ts';

type PopularListsParams =
  & { type: ApiListsType }
  & PaginationParams
  & ApiParams;

const popularListsRequest = (
  { fetch, type, page, limit }: PopularListsParams,
) =>
  api({ fetch }).lists.popularByType({
    params: { type },
    query: { page, limit },
  });

export const popularListsQuery = defineInfiniteQuery({
  key: 'popularLists',
  invalidations: [],
  dependencies: (params) => [params.type, params.page, params.limit],
  request: popularListsRequest,
  mapper: (response) => ({
    entries: response.body.map(({ list }) => mapToMediaListSummary(list)),
    page: extractPageMeta(response.headers),
  }),
  schema: PaginatableSchemaFactory(MediaListSummarySchema),
  ttl: time.minutes(30),
});
