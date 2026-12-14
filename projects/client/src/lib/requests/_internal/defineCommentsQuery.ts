import { defineInfiniteQuery } from '$lib/features/query/defineQuery.ts';
import type { Dependency } from '$lib/features/query/models/Dependency.ts';
import { extractPageMeta } from '$lib/requests/_internal/extractPageMeta.ts';
import { mapToMediaComment } from '$lib/requests/_internal/mapToMediaComment.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { MediaCommentSchema } from '$lib/requests/models/MediaComment.ts';
import { PaginatableSchemaFactory } from '$lib/requests/models/Paginatable.ts';
import type { PaginationParams } from '$lib/requests/models/PaginationParams.ts';
import type { RowsResponse } from '$lib/requests/models/RowsResponse.ts';
import { time } from '$lib/utils/timing/time.ts';
import type { CommentResponse } from '@trakt/api';

export type CommentsParams = PaginationParams & ApiParams;

function toCommentsQuery({ page, limit }: CommentsParams) {
  return {
    extended: 'images' as const,
    page,
    limit,
  };
}

type CommentsRouteProps<TParams> = {
  client: ReturnType<typeof api>;
  params: TParams;
  query: ReturnType<typeof toCommentsQuery>;
};

type DefineCommentsQueryProps<TParams extends CommentsParams> = {
  key: string;
  dependencies: (params: TParams) => Dependency[];
  route: (
    props: CommentsRouteProps<TParams>,
  ) => Promise<RowsResponse<CommentResponse>>;
};

export function defineCommentsQuery<TParams extends CommentsParams>(
  { key, dependencies, route }: DefineCommentsQueryProps<TParams>,
) {
  return defineInfiniteQuery({
    key,
    invalidations: [],
    dependencies: (params: TParams) => [
      ...dependencies(params),
      params.page,
      params.limit,
    ],
    request: (params: TParams) =>
      route({
        client: api({ fetch: params.fetch }),
        params,
        query: toCommentsQuery(params),
      }),
    mapper: (response) => ({
      entries: response.body.map(mapToMediaComment),
      page: extractPageMeta(response.headers),
    }),
    schema: PaginatableSchemaFactory(MediaCommentSchema),
    ttl: time.minutes(30),
  });
}
