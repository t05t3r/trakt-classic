import { z } from 'zod';

export const MediaListsSortSchema = z.enum([
  'popular',
  'likes',
  'items',
  'added',
  'updated',
]);

export type MediaListsSort = z.infer<typeof MediaListsSortSchema>;
