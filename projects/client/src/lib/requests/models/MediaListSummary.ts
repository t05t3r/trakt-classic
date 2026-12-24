import { UserProfileSchema } from '$lib/requests/models/UserProfile.ts';
import { z } from 'zod';
import { ImageUrlsSchema } from './ImageUrlsSchema.ts';
import { ListPrivacySchema } from './ListPrivacy.ts';
import { ListTypeSchema } from './ListType.ts';
import { SortDirectionSchema } from './SortDirection.ts';

export const MediaListSummarySchema = z.object({
  id: z.number(),
  key: z.string(),
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  user: UserProfileSchema,
  count: z.number(),
  likeCount: z.number(),
  commentCount: z.number(),
  allowComments: z.boolean(),
  posters: z.array(z.object({
    url: ImageUrlsSchema,
  })),
  createdAt: z.date(),
  updatedAt: z.date(),
  sortHow: SortDirectionSchema,
  sortBy: z.string(),
  type: ListTypeSchema,
  privacy: ListPrivacySchema,
  displayNumbers: z.boolean(),
  // The List's total runtime in minutes, when the API sends one.
  totalRuntime: z.number().nullish(),
});

export type MediaListSummary = z.infer<typeof MediaListSummarySchema>;
