import { z } from 'zod';
import { ListPrivacySchema } from '../models/ListPrivacy.ts';
import { ListTypeSchema } from '../models/ListType.ts';
import type { MediaListSummary } from '../models/MediaListSummary.ts';
import { mapToPoster } from './mapToPoster.ts';
import { mapToUserProfile, ProfileFieldsSchema } from './mapToUserProfile.ts';
import { parsedOr } from './parsedOr.ts';
import { toSortDirection } from './toSortDirection.ts';

// The fields a row reads, loose where its mapping takes any string.
export const ListSummaryFieldsSchema = z.object({
  ids: z.object({ trakt: z.number(), slug: z.string() }),
  name: z.string(),
  description: z.string().nullish(),
  privacy: z.string(),
  type: z.string(),
  display_numbers: z.boolean(),
  sort_by: z.string(),
  sort_how: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
  item_count: z.number(),
  total_runtime: z.number().nullish(),
  likes: z.number(),
  user: ProfileFieldsSchema,
  images: z.object({ posters: z.array(z.string()) }).nullish(),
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
    createdAt: new Date(listResponse.created_at),
    updatedAt: new Date(listResponse.updated_at),
    sortHow: toSortDirection(listResponse.sort_how),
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
