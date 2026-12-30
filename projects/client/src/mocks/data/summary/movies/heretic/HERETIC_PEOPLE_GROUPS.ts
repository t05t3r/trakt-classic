import type { PeopleGroup } from '$lib/features/summary/PeopleGroup.ts';
import { castGroup } from '$mocks/data/people/castGroup.ts';
import { crewGroup } from '$mocks/data/people/crewGroup.ts';
import { MovieHereticPeopleMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticPeopleMappedMock.ts';

export const HERETIC_PEOPLE_GROUPS: ReadonlyArray<PeopleGroup> = [
  castGroup({
    value: 'cast',
    label: 'Cast',
    members: MovieHereticPeopleMappedMock.cast,
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'directing',
    roles: ['Director', 'First Assistant Director', 'Director'],
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'writing',
    roles: ['Writer', 'Writer'],
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'production',
    roles: ['Casting Associate'],
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'art',
    roles: ['Production Design'],
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'camera',
    roles: ['Director of Photography'],
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'costume & make-up',
    roles: ['Costume Design'],
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'crew',
    roles: ['Transportation Captain'],
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'editing',
    roles: ['Editor'],
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'lighting',
    roles: ['Lighting Technician'],
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'sound',
    roles: ['Sound Effects Editor'],
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'stunts',
    roles: ['Stunt Coordinator'],
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'visual effects',
    roles: ['Visual Effects Supervisor'],
  }),
];
