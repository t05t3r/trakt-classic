import type { PeopleGroup } from '$lib/features/summary/PeopleGroup.ts';
import type { CastMember } from '$lib/requests/models/MediaCrew.ts';
import { castGroup } from '$mocks/data/people/castGroup.ts';
import { crewGroup } from '$mocks/data/people/crewGroup.ts';
import { EpisodeSiloPeopleMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloPeopleMappedMock.ts';

const uncounted = (
  { episodeCount: _, ...member }: CastMember,
): CastMember => member;

// An episode's groups leave out the episode counts its people carry.
export const SILO_EPISODE_PEOPLE_GROUPS: ReadonlyArray<PeopleGroup> = [
  castGroup({
    value: 'season-regulars',
    label: 'Season Regulars',
    members: EpisodeSiloPeopleMappedMock.cast.map(uncounted),
  }),
  castGroup({
    value: 'guest-stars',
    label: 'Guest Stars',
    members: EpisodeSiloPeopleMappedMock.guestStars.map(uncounted),
  }),
  crewGroup({
    crew: EpisodeSiloPeopleMappedMock.crew,
    department: 'directing',
    value: 'directing',
    label: 'Directing',
    roles: ['Director'],
  }),
  crewGroup({
    crew: EpisodeSiloPeopleMappedMock.crew,
    department: 'writing',
    value: 'writing',
    label: 'Writing',
    roles: ['Writer'],
  }),
  crewGroup({
    crew: EpisodeSiloPeopleMappedMock.crew,
    department: 'camera',
    value: 'camera',
    label: 'Camera',
    roles: ['Director of Photography'],
  }),
  crewGroup({
    crew: EpisodeSiloPeopleMappedMock.crew,
    department: 'crew',
    value: 'crew',
    label: 'Crew',
    roles: ['Stunts'],
  }),
  crewGroup({
    crew: EpisodeSiloPeopleMappedMock.crew,
    department: 'editing',
    value: 'editing',
    label: 'Editing',
    roles: ['Editor'],
  }),
  crewGroup({
    crew: EpisodeSiloPeopleMappedMock.crew,
    department: 'stunts',
    value: 'stunts',
    label: 'Stunts',
    roles: ['Stunt Double'],
  }),
];
