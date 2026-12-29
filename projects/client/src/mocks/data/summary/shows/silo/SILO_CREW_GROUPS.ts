import type { PeopleGroup } from '$lib/features/summary/PeopleGroup.ts';
import { crewGroup } from '$mocks/data/people/crewGroup.ts';
import { ShowSiloPeopleMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloPeopleMappedMock.ts';

export const SILO_CREW_GROUPS: ReadonlyArray<PeopleGroup> = [
  crewGroup({
    crew: ShowSiloPeopleMappedMock.crew,
    department: 'created by',
    value: 'created-by',
    label: 'Created By',
    roles: ['Creator, Developer', 'Creator'],
  }),
  crewGroup({
    crew: ShowSiloPeopleMappedMock.crew,
    department: 'directing',
    value: 'directing',
    label: 'Directing',
    roles: ['Director', 'Director'],
  }),
  crewGroup({
    crew: ShowSiloPeopleMappedMock.crew,
    department: 'writing',
    value: 'writing',
    label: 'Writing',
    roles: ['Book', 'Writer'],
  }),
  crewGroup({
    crew: ShowSiloPeopleMappedMock.crew,
    department: 'production',
    value: 'production',
    label: 'Production',
    roles: ['Executive Producer'],
  }),
  crewGroup({
    crew: ShowSiloPeopleMappedMock.crew,
    department: 'art',
    value: 'art',
    label: 'Art',
    roles: ['Art Direction'],
  }),
  crewGroup({
    crew: ShowSiloPeopleMappedMock.crew,
    department: 'camera',
    value: 'camera',
    label: 'Camera',
    roles: ['Director of Photography'],
  }),
  crewGroup({
    crew: ShowSiloPeopleMappedMock.crew,
    department: 'costume & make-up',
    value: 'costume-make-up',
    label: 'Costume & Make-Up',
    roles: ['Hair Designer, Makeup Designer'],
  }),
  crewGroup({
    crew: ShowSiloPeopleMappedMock.crew,
    department: 'editing',
    value: 'editing',
    label: 'Editing',
    roles: ['Colorist'],
  }),
  crewGroup({
    crew: ShowSiloPeopleMappedMock.crew,
    department: 'sound',
    value: 'sound',
    label: 'Sound',
    roles: ['Sound Designer, Supervising Sound Editor'],
  }),
  crewGroup({
    crew: ShowSiloPeopleMappedMock.crew,
    department: 'stunts',
    value: 'stunts',
    label: 'Stunts',
    roles: ['Stunt Coordinator'],
  }),
  crewGroup({
    crew: ShowSiloPeopleMappedMock.crew,
    department: 'visual effects',
    value: 'visual-effects',
    label: 'Visual Effects',
    roles: ['Special Effects Supervisor'],
  }),
];
