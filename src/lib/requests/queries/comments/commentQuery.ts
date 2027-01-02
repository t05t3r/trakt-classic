import { defineQuery } from '#lib/features/query/defineQuery.ts';
import {
  CommentFieldsSchema,
  mapToMediaComment,
} from '#lib/requests/_internal/mapToMediaComment.ts';
import { requestComments } from '#lib/requests/_internal/requestComments.ts';
import type { ApiParams } from '#lib/requests/api.ts';
import { MediaCommentSchema } from '#lib/requests/models/MediaComment.ts';
import { time } from '#lib/utils/timing/time.ts';

type CommentParams = { id: number } & ApiParams;

const commentRequest = ({ fetch, id }: CommentParams) =>
  requestComments({
    fetch,
    path: `/comments/${id}`,
    schema: CommentFieldsSchema,
  });

export const commentQuery = defineQuery({
  key: 'comment',
  invalidations: [],
  dependencies: (params) => [params.id],
  request: commentRequest,
  mapper: ({ body }) => (body ? mapToMediaComment(body) : null),
  schema: MediaCommentSchema.nullable(),
  ttl: time.minutes(30),
});
