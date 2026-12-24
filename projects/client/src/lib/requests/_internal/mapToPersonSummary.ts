import { personResponseSchema } from '@trakt/api';
import { z } from 'zod';
import { crewPositionSchema } from '../models/CrewPosition.ts';
import type { PersonSummary } from '../models/PersonSummary.ts';
import { parseDateOnly } from '$lib/utils/date/parseDateOnly.ts';
import { mapToHeadshot } from './mapToHeadshot.ts';
import { mapToSocialMedia } from './mapToSocialMedia.ts';

// The fields a person maps from, with any department, since the SDK lists only those it knows.
export const PersonFieldsSchema = personResponseSchema.pick({
  name: true,
  ids: true,
  social_ids: true,
  biography: true,
  birthday: true,
  height: true,
  death: true,
  images: true,
}).extend({
  known_for_department: z.string().nullish(),
});

export type PersonFields = z.infer<typeof PersonFieldsSchema>;

export const mapToPersonSummary = (
  response: PersonFields,
): PersonSummary => {
  return {
    id: response.ids.trakt,
    key: `person-${response.ids.trakt}`,
    slug: response.ids.slug,
    imdb: response.ids.imdb,
    name: response.name,
    biography: response.biography ?? '',
    knownFor:
      crewPositionSchema.safeParse(response.known_for_department).data ?? null,
    headshot: mapToHeadshot(response.images),
    height: response.height,
    birthday: parseDateOnly(response.birthday) ?? null,
    socialMedia: mapToSocialMedia(response),
    deathDate: parseDateOnly(response.death) ?? null,
  };
};
