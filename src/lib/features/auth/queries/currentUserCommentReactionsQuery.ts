import { defineInfiniteQuery } from '#lib/features/query/defineQuery.ts';
import { extractPageMeta } from '#lib/requests/_internal/extractPageMeta.ts';
import { WholeRowsSchemaFactory } from '#lib/requests/_internal/WholeRowsSchemaFactory.ts';
import { api, type ApiParams } from '#lib/requests/api.ts';
import { MAX_PAGE_LIMIT } from '#lib/requests/MAX_PAGE_LIMIT.ts';
import { InvalidateAction } from '#lib/requests/models/InvalidateAction.ts';
import { PaginatableSchemaFactory } from '#lib/requests/models/Paginatable.ts';
import type { PaginationParams } from '#lib/requests/models/PaginationParams.ts';
import { ReactionTypeSchema } from '#lib/requests/models/ReactionType.ts';
import { time } from '#lib/utils/timing/time.ts';
import { z } from 'zod';

const OwnCommentReactionSchema = z.object({
  id: z.number(),
  type: ReactionTypeSchema,
});
export type OwnCommentReaction = z.infer<typeof OwnCommentReactionSchema>;

const OwnReactionRowsSchema = WholeRowsSchemaFactory(
  z.object({
    comment: z.object({ id: z.number() }),
    reaction: z.object({ type: ReactionTypeSchema }),
  }),
);

const currentUserCommentReactionsRequest = (
  { fetch, page = 1 }: Pick<PaginationParams, 'page'> & ApiParams,
) =>
  api({ fetch })
    .users
    .reactions
    .comments({ query: { extended: 'min', page, limit: MAX_PAGE_LIMIT } });

export const currentUserCommentReactionsQuery = defineInfiniteQuery({
  key: 'currentUserCommentReactions',
  invalidations: [InvalidateAction.Reacted],
  dependencies: (params) => [params.page],
  request: currentUserCommentReactionsRequest,
  mapper: (response) => ({
    entries: OwnReactionRowsSchema.parse(response.body)
      .map(({ comment, reaction }) => ({
        id: comment.id,
        type: reaction.type,
      })),
    page: extractPageMeta(response.headers),
  }),
  schema: PaginatableSchemaFactory(OwnCommentReactionSchema),
  ttl: time.hours(12),
});
