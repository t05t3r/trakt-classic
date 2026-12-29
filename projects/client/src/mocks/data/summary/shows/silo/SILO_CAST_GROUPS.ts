import { ShowSiloPeopleMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloPeopleMappedMock.ts';

export const SILO_CAST_GROUPS = [
  { key: 'regulars', members: ShowSiloPeopleMappedMock.cast },
  { key: 'guest', members: ShowSiloPeopleMappedMock.guestStars },
] as const;
