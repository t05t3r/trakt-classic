import type { PeopleGroup } from '#lib/features/summary/PeopleGroup.ts';
import { castGroup } from '#mocks/data/people/castGroup.ts';
import { ShowSiloPeopleMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloPeopleMappedMock.ts';
import { SILO_CREW_GROUPS } from '#mocks/data/summary/shows/silo/SILO_CREW_GROUPS.ts';
import { SILO_GUEST_STARS_GROUP } from '#mocks/data/summary/shows/silo/SILO_GUEST_STARS_GROUP.ts';

export const SILO_SEASON_PEOPLE_GROUPS: ReadonlyArray<PeopleGroup> = [
  castGroup({
    value: 'season-regulars',
    label: 'Season Regulars',
    members: ShowSiloPeopleMappedMock.cast,
  }),
  SILO_GUEST_STARS_GROUP,
  ...SILO_CREW_GROUPS,
];
