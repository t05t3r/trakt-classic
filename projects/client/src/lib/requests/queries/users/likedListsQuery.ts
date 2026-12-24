import { defineInfiniteQuery } from '$lib/features/query/defineQuery.ts';
import { extractPageMeta } from '$lib/requests/_internal/extractPageMeta.ts';
import {
  type ListSummaryFields,
  ListSummaryFieldsSchema,
  mapToMediaListSummary,
} from '$lib/requests/_internal/mapToMediaListSummary.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { MediaListSummarySchema } from '$lib/requests/models/MediaListSummary.ts';
import { PaginatableSchemaFactory } from '$lib/requests/models/Paginatable.ts';
import type { PaginationParams } from '$lib/requests/models/PaginationParams.ts';
import { time } from '$lib/utils/timing/time.ts';

type LikedListsParams = ApiParams & PaginationParams;

// The SDK declares `likes` twice; the `/likes/:type` route is the one that runs.
const likedListsRequest = ({ fetch, page, limit }: LikedListsParams) =>
  api({ fetch })
    .users
    .likes({
      params: { id: 'me', type: 'lists' },
      query: { extended: 'images', page, limit },
    });

// A like may carry only part of its list, too little to draw a row from.
const toWholeList = (like: object): ReadonlyArray<ListSummaryFields> => {
  if (!('list' in like)) return [];

  const parsed = ListSummaryFieldsSchema.safeParse(like.list);
  return parsed.success ? [parsed.data] : [];
};

export const likedListsQuery = defineInfiniteQuery({
  key: 'likedLists',
  invalidations: [InvalidateAction.List.Like],
  dependencies: (params) => [params.page, params.limit],
  request: likedListsRequest,
  mapper: (response) => ({
    entries: response.body.flatMap(toWholeList).map(mapToMediaListSummary),
    page: extractPageMeta(response.headers),
  }),
  schema: PaginatableSchemaFactory(MediaListSummarySchema),
  ttl: time.minutes(30),
});
