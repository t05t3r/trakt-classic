import type { MediaComment } from '../models/MediaComment.ts';
import { commentResponseSchema, reactionsSchema } from '@trakt/api';
import { z } from 'zod';
import { mapToUserProfile, ProfileFieldsSchema } from './mapToUserProfile.ts';

// The fields a comment maps from, its dates loose, since `new Date` reads any.
export const CommentFieldsSchema = commentResponseSchema.pick({
  id: true,
  parent_id: true,
  comment: true,
  gif: true,
  spoiler: true,
  review: true,
  replies: true,
  user_stats: true,
}).extend({
  created_at: z.string(),
  updated_at: z.string(),
  user: ProfileFieldsSchema,
  reactions: z.object({ distribution: z.record(z.number()) }).nullish(),
});

export type CommentFields = z.infer<typeof CommentFieldsSchema>;

export function mapToMediaComment(
  commentResponse: CommentFields,
): MediaComment {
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
    reactions: reactionsSchema.options.map((type) => ({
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
