import { SILO_SEASON_PARAMS } from '$mocks/data/shows/SILO_SEASON_PARAMS.ts';
import { SILO_SEASON_PEOPLE_URL } from '$mocks/data/shows/SILO_SEASON_PEOPLE_URL.ts';
import { ShowSiloPeopleMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloPeopleMappedMock.ts';
import { ShowSiloPeopleResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloPeopleResponseMock.ts';
import { describeExtendedQuery } from '$test/beds/query/describeExtendedQuery.ts';
import { showSeasonPeopleQuery } from './showSeasonPeopleQuery.ts';

describeExtendedQuery({
  name: 'showSeasonPeopleQuery',
  subject: 'people for a season of Silo (2023)',
  query: () => showSeasonPeopleQuery(SILO_SEASON_PARAMS),
  extended: 'images,guest_stars',
  url: SILO_SEASON_PEOPLE_URL,
  response: ShowSiloPeopleResponseMock,
  mapped: ShowSiloPeopleMappedMock,
});
