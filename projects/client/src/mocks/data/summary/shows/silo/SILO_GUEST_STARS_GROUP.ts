import type { PeopleGroup } from '$lib/features/summary/PeopleGroup.ts';
import { castGroup } from '$mocks/data/people/castGroup.ts';
import { ShowSiloPeopleMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloPeopleMappedMock.ts';

export const SILO_GUEST_STARS_GROUP: PeopleGroup = castGroup({
  value: 'guest-stars',
  label: 'Guest Stars',
  members: ShowSiloPeopleMappedMock.guestStars,
});
