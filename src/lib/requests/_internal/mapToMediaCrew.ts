import { mergeDepartments } from '#lib/features/people/departments.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import type {
  CastMember,
  CrewMember,
  MediaCrew,
} from '#lib/requests/models/MediaCrew.ts';
import type { CastResponse, CrewResponse, PeopleResponse } from '@trakt/api';
import { mapToHeadshot } from './mapToHeadshot.ts';

function toMember(response: CrewResponse | CastResponse) {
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
  crewResponse: CrewResponse,
): CrewMember {
  return ({
    ...toMember(crewResponse),
    jobs: crewResponse.jobs,
  });
}

function toCastMember(
  castResponse: CastResponse,
): CastMember {
  const characters = castResponse.characters ?? [];

  return ({
    ...toMember(castResponse),
    characterName: castResponse.character ?? characters.at(0) ?? '',
    ...(characters.length > 1 ? { characters } : {}),
  });
}

function toDepartments(
  crew: Readonly<Record<string, ReadonlyArray<CrewResponse>>>,
): MediaCrew['crew'] {
  const members = Object.fromEntries(
    Object.entries(crew).map(([name, rows]) => [name, rows.map(toCrewMember)]),
  );

  return mergeDepartments(members);
}

export function mapToMediaCrew(
  response: PeopleResponse | undefined,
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
