import type { PeopleGroup } from '$lib/features/summary/PeopleGroup.ts';
import { crewGroup } from '$mocks/data/people/crewGroup.ts';
import { ShowSiloPeopleMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloPeopleMappedMock.ts';

export const SILO_CREW_GROUPS: ReadonlyArray<PeopleGroup> = [
  crewGroup({
    crew: ShowSiloPeopleMappedMock.crew,
    department: 'created by',
    roles: ['Creator, Developer', 'Creator'],
  }),
  crewGroup({
    crew: ShowSiloPeopleMappedMock.crew,
    department: 'directing',
    roles: ['Director', 'Director'],
  }),
  crewGroup({
    crew: ShowSiloPeopleMappedMock.crew,
    department: 'writing',
    roles: ['Book', 'Writer'],
  }),
  crewGroup({
    crew: ShowSiloPeopleMappedMock.crew,
    department: 'production',
    roles: ['Executive Producer'],
  }),
  crewGroup({
    crew: ShowSiloPeopleMappedMock.crew,
    department: 'art',
    roles: ['Art Direction'],
  }),
  crewGroup({
    crew: ShowSiloPeopleMappedMock.crew,
    department: 'camera',
    roles: ['Director of Photography'],
  }),
  crewGroup({
    crew: ShowSiloPeopleMappedMock.crew,
    department: 'costume & make-up',
    roles: ['Hair Designer, Makeup Designer'],
  }),
  crewGroup({
    crew: ShowSiloPeopleMappedMock.crew,
    department: 'editing',
    roles: ['Colorist'],
  }),
  crewGroup({
    crew: ShowSiloPeopleMappedMock.crew,
    department: 'sound',
    roles: ['Sound Designer, Supervising Sound Editor'],
  }),
  crewGroup({
    crew: ShowSiloPeopleMappedMock.crew,
    department: 'stunts',
    roles: ['Stunt Coordinator'],
  }),
  crewGroup({
    crew: ShowSiloPeopleMappedMock.crew,
    department: 'visual effects',
    roles: ['Special Effects Supervisor'],
  }),
];
