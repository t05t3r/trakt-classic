import { listResponseSchema } from '@trakt/api';
import { z } from 'zod';
import { ListPrivacySchema } from '../models/ListPrivacy.ts';
import { ListTypeSchema } from '../models/ListType.ts';
import type { MediaListSummary } from '../models/MediaListSummary.ts';
import { SortDirectionSchema } from '../models/SortDirection.ts';
import { mapToPoster } from './mapToPoster.ts';
import { mapToUserProfile, ProfileFieldsSchema } from './mapToUserProfile.ts';
import { parsedOr } from './parsedOr.ts';

// The fields a row reads, loose where its mapping takes any string.
export const ListSummaryFieldsSchema = listResponseSchema.pick({
  name: true,
  description: true,
  display_numbers: true,
  allow_comments: true,
  item_count: true,
  total_runtime: true,
  comment_count: true,
  likes: true,
  ids: true,
  images: true,
}).extend({
  privacy: z.string(),
  type: z.string(),
  sort_by: z.string(),
  sort_how: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
  user: ProfileFieldsSchema,
});

export type ListSummaryFields = z.infer<typeof ListSummaryFieldsSchema>;

export function mapToMediaListSummary(
  listResponse: ListSummaryFields,
): MediaListSummary {
  return {
    id: listResponse.ids.trakt,
    key: `list-${listResponse.ids.trakt}`,
    slug: listResponse.ids.slug,
    name: listResponse.name,
    description: listResponse.description ?? '',
    user: mapToUserProfile(listResponse.user),
    count: listResponse.item_count,
    likeCount: listResponse.likes,
    commentCount: listResponse.comment_count,
    allowComments: listResponse.allow_comments,
    createdAt: new Date(listResponse.created_at),
    updatedAt: new Date(listResponse.updated_at),
    sortHow: parsedOr({
      schema: SortDirectionSchema,
      value: listResponse.sort_how,
      fallback: 'asc',
    }),
    sortBy: listResponse.sort_by,
    posters: (listResponse.images?.posters ?? [])
      .map((poster) => mapToPoster({ poster: [poster] })),
    type: parsedOr({
      schema: ListTypeSchema,
      value: listResponse.type,
      fallback: 'personal',
    }),
    privacy: parsedOr({
      schema: ListPrivacySchema,
      value: listResponse.privacy,
      fallback: 'public',
    }),
    displayNumbers: listResponse.display_numbers,
    totalRuntime: listResponse.total_runtime,
  };
}
