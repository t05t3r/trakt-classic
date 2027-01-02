import { UserProfileSchema } from '#lib/requests/models/UserProfile.ts';
import { z } from 'zod';
import { ReactionTypeSchema } from './ReactionType.ts';

export const MediaCommentSchema = z.object({
  id: z.number(),
  key: z.string(),
  parentId: z.number(),
  createdAt: z.date(),
  updatedAt: z.date(),
  comment: z.string(),
  gif: z.string().nullish(),
  isSpoiler: z.boolean(),
  isReview: z.boolean(),
  replyCount: z.number(),
  reactions: z.array(
    z.object({
      type: ReactionTypeSchema,
      count: z.number(),
    }),
  ),
  user: UserProfileSchema.extend({
    stats: z.object({
      rating: z.number().nullish(),
      playCount: z.number(),
      completedCount: z.number(),
    }),
  }),
});

export type MediaComment = z.infer<typeof MediaCommentSchema>;
