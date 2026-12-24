import { HUGH_GRANT_RESPONSE } from '$mocks/data/search/HUGH_GRANT_RESPONSE.ts';
import type { PersonResponse } from '@trakt/api';

type PersonThisMonthResponse = PersonResponse & {
  type: 'person';
  score: number;
};

export const PeopleThisMonthResponseMock: PersonThisMonthResponse[] = [
  { ...HUGH_GRANT_RESPONSE, type: 'person', score: 661088 },
  {
    ...HUGH_GRANT_RESPONSE,
    type: 'person',
    score: 540210,
    name: 'Ada Example',
    ids: { trakt: 4706, slug: 'ada-example', imdb: 'nm0000425', tmdb: 3292 },
    birthday: '1950-09-22',
    death: '2020-01-05',
    known_for_department: 'directing',
  },
];
