import { mergeDepartments } from '#lib/features/people/departments.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import type {
  CastMember,
  CrewMember,
  MediaCrew,
} from '#lib/requests/models/MediaCrew.ts';
import { z } from 'zod';
import { mapToHeadshot } from './mapToHeadshot.ts';

const MemberFieldsSchema = z.object({
  person: z.object({
    name: z.string(),
    ids: z.object({ slug: z.string() }),
    images: z.object({ headshot: z.array(z.string()) }).nullish(),
  }),
  episode_count: z.number().nullish(),
});

const CastFieldsSchema = MemberFieldsSchema.extend({
  character: z.string(),
  characters: z.array(z.string()),
});

const CrewFieldsSchema = MemberFieldsSchema.extend({
  jobs: z.array(z.string()),
});

// The fields a title's people map from, with any department, known to us or not.
export const PeopleFieldsSchema = z.object({
  cast: z.array(CastFieldsSchema).nullish(),
  guest_stars: z.array(CastFieldsSchema).nullish(),
  crew: z.record(z.string(), z.array(CrewFieldsSchema)).nullish(),
});

type MemberFields = z.infer<typeof MemberFieldsSchema>;
type CastFields = z.infer<typeof CastFieldsSchema>;
type CrewFields = z.infer<typeof CrewFieldsSchema>;
type PeopleFields = z.infer<typeof PeopleFieldsSchema>;

function toMember(response: MemberFields) {
  return ({
    name: response.person.name,
    key: response.person.ids.slug,
    headshot: mapToHeadshot(response.person.images),
    ...(response.episode_count != null
      ? { episodeCount: response.episode_count }
      : {}),
  });
}

function toCrewMember(
  crewResponse: CrewFields,
): CrewMember {
  return ({
    ...toMember(crewResponse),
    jobs: crewResponse.jobs,
  });
}

function toCastMember(
  castResponse: CastFields,
): CastMember {
  const characters = castResponse.characters ?? [];

  return ({
    ...toMember(castResponse),
    characterName: castResponse.character ?? characters.at(0) ?? '',
    ...(characters.length > 1 ? { characters } : {}),
  });
}

function toDepartments(
  crew: Readonly<Record<string, ReadonlyArray<CrewFields>>>,
): MediaCrew['crew'] {
  const members = Object.fromEntries(
    Object.entries(crew).map(([name, rows]) => [name, rows.map(toCrewMember)]),
  );

  return mergeDepartments(members);
}

export function mapToMediaCrew(
  response: PeopleFields | undefined,
): MediaCrew {
  const people = assertDefined(
    response,
    'People response body is missing',
  );

  return {
    cast: (people.cast ?? [])
      .map(toCastMember),
    guestStars: (people.guest_stars ?? [])
      .map(toCastMember),
    crew: toDepartments(people.crew ?? {}),
  };
}
