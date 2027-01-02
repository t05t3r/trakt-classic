import type { PersonSummary } from '$lib/requests/models/PersonSummary.ts';
import { HUGH_GRANT } from '$mocks/data/search/HUGH_GRANT.ts';

export const PeopleThisMonthMappedMock: PersonSummary[] = [
  HUGH_GRANT,
  {
    ...HUGH_GRANT,
    id: 4706,
    key: 'person-4706',
    slug: 'ada-example',
    imdb: 'nm0000425',
    name: 'Ada Example',
    birthday: new Date(1950, 8, 22),
    deathDate: new Date(2020, 0, 5),
    knownFor: 'directing',
  },
];
