import { ShowSiloPeopleMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloPeopleMappedMock.ts';

export const SILO_SEASON_CAST_GROUPS = [
  { key: 'seasonRegulars', members: ShowSiloPeopleMappedMock.cast },
  { key: 'guest', members: ShowSiloPeopleMappedMock.guestStars },
] as const;
