import { DavidKeighleyKnownForResponseMock } from '$mocks/data/people/response/DavidKeighleyKnownForResponseMock.ts';
import { DavidKeighleyMovieCreditsResponseMock } from '$mocks/data/people/response/DavidKeighleyMovieCreditsResponseMock.ts';
import { DavidKeighleyResponseMock } from '$mocks/data/people/response/DavidKeighleyResponseMock.ts';
import { JaneDoeResponseMock } from '$mocks/data/people/response/JaneDoeResponseMock.ts';
import { MattDamonKnownForResponseMock } from '$mocks/data/people/response/MattDamonKnownForResponseMock.ts';
import { MattDamonMovieCreditsResponseMock } from '$mocks/data/people/response/MattDamonMovieCreditsResponseMock.ts';
import { MattDamonResponseMock } from '$mocks/data/people/response/MattDamonResponseMock.ts';
import { MattDamonShowCreditsResponseMock } from '$mocks/data/people/response/MattDamonShowCreditsResponseMock.ts';
import { MickeyShilowichMovieCreditsResponseMock } from '$mocks/data/people/response/MickeyShilowichMovieCreditsResponseMock.ts';
import { MickeyShilowichResponseMock } from '$mocks/data/people/response/MickeyShilowichResponseMock.ts';
import { PEOPLE_THIS_MONTH_URL } from '$mocks/data/people/PEOPLE_THIS_MONTH_URL.ts';
import { PeopleThisMonthResponseMock } from '$mocks/data/people/response/PeopleThisMonthResponseMock.ts';
import { PeopleEmptyResponseMock } from '$mocks/data/summary/response/PeopleEmptyResponseMock.ts';
import type { PersonResponse } from '@trakt/api';
import { http, HttpResponse, type JsonBodyType } from 'msw';

type PersonAnswers = {
  person: PersonResponse;
  movies?: JsonBodyType;
  shows?: JsonBodyType;
  knownFor?: JsonBodyType;
};

// A person with no known-for titles answers 204, not an empty list.
const servePerson = ({
  person,
  movies = PeopleEmptyResponseMock,
  shows = PeopleEmptyResponseMock,
  knownFor,
}: PersonAnswers) => {
  const url = `http://localhost/people/${person.ids.slug}`;

  return [
    http.get(url, () => HttpResponse.json(person)),
    http.get(`${url}/movies`, () => HttpResponse.json(movies)),
    http.get(`${url}/shows`, () => HttpResponse.json(shows)),
    http.get(
      `${url}/known_for`,
      () =>
        knownFor
          ? HttpResponse.json(knownFor)
          : new HttpResponse(null, { status: 204 }),
    ),
  ];
};

export const people = [
  http.get(
    PEOPLE_THIS_MONTH_URL,
    () => HttpResponse.json(PeopleThisMonthResponseMock),
  ),
  ...servePerson({
    person: MattDamonResponseMock,
    movies: MattDamonMovieCreditsResponseMock,
    shows: MattDamonShowCreditsResponseMock,
    knownFor: MattDamonKnownForResponseMock,
  }),
  ...servePerson({
    person: DavidKeighleyResponseMock,
    movies: DavidKeighleyMovieCreditsResponseMock,
    knownFor: DavidKeighleyKnownForResponseMock,
  }),
  ...servePerson({
    person: MickeyShilowichResponseMock,
    movies: MickeyShilowichMovieCreditsResponseMock,
  }),
  ...servePerson({ person: JaneDoeResponseMock }),
];
