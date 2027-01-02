import type { MediaComment } from '../models/MediaComment.ts';
import { ReactionTypeSchema } from '../models/ReactionType.ts';
import { z } from 'zod';
import { mapToUserProfile, ProfileFieldsSchema } from './mapToUserProfile.ts';

// The fields a comment maps from.
export const CommentFieldsSchema = z.object({
  id: z.number(),
  parent_id: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
  comment: z.string(),
  gif: z.object({ url: z.string() }).nullish(),
  spoiler: z.boolean(),
  review: z.boolean(),
  replies: z.number(),
  user_stats: z.object({
    rating: z.number().nullish(),
    play_count: z.number(),
    completed_count: z.number(),
  }),
  user: ProfileFieldsSchema,
  reactions: z
    .object({
      distribution: z.record(z.string(), z.number()),
    })
    .nullish(),
});

export type CommentFields = z.infer<typeof CommentFieldsSchema>;

export function mapToMediaComment(commentResponse: CommentFields): MediaComment {
  return {
    id: commentResponse.id,
    key: `comment-${commentResponse.id}`,
    parentId: commentResponse.parent_id,
    createdAt: new Date(commentResponse.created_at),
    updatedAt: new Date(commentResponse.updated_at),
    comment: commentResponse.comment,
    gif: commentResponse.gif?.url ?? null,
    isSpoiler: commentResponse.spoiler,
    isReview: commentResponse.review,
    replyCount: commentResponse.replies,
    reactions: ReactionTypeSchema.options.map((type) => ({
      type,
      count: commentResponse.reactions?.distribution[type] ?? 0,
    })),
    user: {
      ...mapToUserProfile(commentResponse.user),
      stats: {
        rating: commentResponse.user_stats.rating,
        playCount: commentResponse.user_stats.play_count,
        completedCount: commentResponse.user_stats.completed_count,
      },
    },
  };
}
