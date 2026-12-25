import { z } from 'zod';

export const CommentSortTypeSchema = z.enum([
  'newest',
  'oldest',
  'likes',
  'replies',
  'highest',
  'lowest',
  'plays',
]);
export type CommentSortType = z.infer<typeof CommentSortTypeSchema>;
