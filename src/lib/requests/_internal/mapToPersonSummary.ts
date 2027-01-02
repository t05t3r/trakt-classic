import { z } from 'zod';
import { crewPositionSchema } from '../models/CrewPosition.ts';
import type { PersonSummary } from '../models/PersonSummary.ts';
import { parseDateOnly } from '#lib/utils/date/parseDateOnly.ts';
import { mapToHeadshot } from './mapToHeadshot.ts';

// The fields a person maps from, with any department, known to us or not.
export const PersonFieldsSchema = z.object({
  name: z.string(),
  ids: z.object({
    trakt: z.number(),
    slug: z.string(),
    imdb: z.string().nullish(),
  }),
  biography: z.string().nullish(),
  birthday: z.string().nullish(),
  height: z.number().nullish(),
  death: z.string().nullish(),
  known_for_department: z.string().nullish(),
  images: z.object({ headshot: z.array(z.string()) }).nullish(),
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
    deathDate: parseDateOnly(response.death) ?? null,
  };
};
