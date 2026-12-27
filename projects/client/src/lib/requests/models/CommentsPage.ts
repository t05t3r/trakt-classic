import { MediaCommentSchema } from '$lib/requests/models/MediaComment.ts';
import { PaginatableSchemaFactory } from '$lib/requests/models/Paginatable.ts';
import { z } from 'zod';

export const CommentsPageSchema = PaginatableSchemaFactory(MediaCommentSchema)
  .extend({
    // The `performance.now()` of its request, which tells what it can hold.
    askedAt: z.number(),
  });

export type CommentsPage = z.infer<typeof CommentsPageSchema>;
