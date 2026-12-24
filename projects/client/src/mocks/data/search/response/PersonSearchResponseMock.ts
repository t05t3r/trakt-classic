import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { MovieHereticPeopleResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticPeopleResponseMock.ts';
import type { SearchResultResponse } from '@trakt/api';

export const PersonSearchResponseMock: SearchResultResponse[] = [
  {
    type: 'person',
    score: 120,
    person: {
      ...assertDefined(MovieHereticPeopleResponseMock.cast?.at(0)).person,
      biography: 'An English actor.',
      birthday: '1960-09-09',
      height: 180,
      known_for_department: 'acting',
    },
  },
];
