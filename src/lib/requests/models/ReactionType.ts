import { z } from 'zod';

export const ReactionTypeSchema = z.enum([
  'like',
  'dislike',
  'love',
  'laugh',
  'shocked',
  'bravo',
  'spoiler',
]);

export type ReactionType = z.infer<typeof ReactionTypeSchema>;
