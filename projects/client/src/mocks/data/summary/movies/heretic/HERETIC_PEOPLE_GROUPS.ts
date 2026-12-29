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
    value: 'directing',
    label: 'Directing',
    roles: ['Director', 'First Assistant Director', 'Director'],
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'writing',
    value: 'writing',
    label: 'Writing',
    roles: ['Writer', 'Writer'],
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'production',
    value: 'production',
    label: 'Production',
    roles: ['Casting Associate'],
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'art',
    value: 'art',
    label: 'Art',
    roles: ['Production Design'],
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'camera',
    value: 'camera',
    label: 'Camera',
    roles: ['Director of Photography'],
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'costume & make-up',
    value: 'costume-make-up',
    label: 'Costume & Make-Up',
    roles: ['Costume Design'],
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'crew',
    value: 'crew',
    label: 'Crew',
    roles: ['Transportation Captain'],
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'editing',
    value: 'editing',
    label: 'Editing',
    roles: ['Editor'],
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'lighting',
    value: 'lighting',
    label: 'Lighting',
    roles: ['Lighting Technician'],
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'sound',
    value: 'sound',
    label: 'Sound',
    roles: ['Sound Effects Editor'],
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'stunts',
    value: 'stunts',
    label: 'Stunts',
    roles: ['Stunt Coordinator'],
  }),
  crewGroup({
    crew: MovieHereticPeopleMappedMock.crew,
    department: 'visual effects',
    value: 'visual-effects',
    label: 'Visual Effects',
    roles: ['Visual Effects Supervisor'],
  }),
];
