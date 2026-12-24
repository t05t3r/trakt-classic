import { PEOPLE_THIS_MONTH_URL } from '$mocks/data/people/PEOPLE_THIS_MONTH_URL.ts';
import { PeopleThisMonthResponseMock } from '$mocks/data/people/response/PeopleThisMonthResponseMock.ts';
import { http, HttpResponse } from 'msw';

export const people = [
  http.get(
    PEOPLE_THIS_MONTH_URL,
    () => HttpResponse.json(PeopleThisMonthResponseMock),
  ),
];
