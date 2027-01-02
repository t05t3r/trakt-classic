import { defineInfiniteQuery } from '$lib/features/query/defineQuery.ts';
import { extractPageMeta } from '$lib/requests/_internal/extractPageMeta.ts';
import {
  CommentFieldsSchema,
  mapToMediaComment,
} from '$lib/requests/_internal/mapToMediaComment.ts';
import { requestComments } from '$lib/requests/_internal/requestComments.ts';
import { WholeRowsSchemaFactory } from '$lib/requests/_internal/WholeRowsSchemaFactory.ts';
import type { ApiParams } from '$lib/requests/api.ts';
import { CommentsPageSchema } from '$lib/requests/models/CommentsPage.ts';
import { EMPTY_PAGE_META } from '$lib/requests/models/EMPTY_PAGE_META.ts';
import type { PaginationParams } from '$lib/requests/models/PaginationParams.ts';
import { time } from '$lib/utils/timing/time.ts';

export type CommentsParams = PaginationParams & ApiParams;

type CommentsAddress = {
  path: string;
  // The API's code; left out, the comments of every language.
  language?: string;
};

type DefineCommentsQueryProps<TParams extends CommentsParams> = {
  key: string;
  toAddress: (params: TParams) => CommentsAddress;
};

const CommentRowsSchema = WholeRowsSchemaFactory(CommentFieldsSchema);

export function defineCommentsQuery<TParams extends CommentsParams>(
  { key, toAddress }: DefineCommentsQueryProps<TParams>,
) {
  return defineInfiniteQuery({
    key,
    invalidations: [],
    dependencies: (params: TParams) => {
      const { path, language } = toAddress(params);
      return [path, language, params.page ?? 1, params.limit];
    },
    request: async (params: TParams) => {
      const { path, language } = toAddress(params);
      const askedAt = performance.now();

      const response = await requestComments({
        fetch: params.fetch,
        path,
        search: { language, page: params.page, limit: params.limit },
        schema: CommentRowsSchema,
      });
      // Mapped as an empty page, so an answer with no content keeps its `askedAt`.
      const status = response.status === 204 ? 200 : response.status;
      return { ...response, status, askedAt };
    },
    mapper: ({ body, headers, askedAt }) => ({
      entries: body?.map(mapToMediaComment) ?? [],
      page: body ? extractPageMeta(headers) : EMPTY_PAGE_META,
      askedAt,
    }),
    schema: CommentsPageSchema,
    ttl: time.minutes(30),
  });
}
