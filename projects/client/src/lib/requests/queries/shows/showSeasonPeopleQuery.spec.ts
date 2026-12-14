import { SILO_SEASON_PARAMS } from '$mocks/data/shows/SILO_SEASON_PARAMS.ts';
import { SILO_SEASON_PEOPLE_URL } from '$mocks/data/shows/SILO_SEASON_PEOPLE_URL.ts';
import { ShowSiloPeopleMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloPeopleMappedMock.ts';
import { ShowSiloPeopleResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloPeopleResponseMock.ts';
import { describePeopleQuery } from '$test/beds/query/describePeopleQuery.ts';
import { showSeasonPeopleQuery } from './showSeasonPeopleQuery.ts';

describePeopleQuery({
  name: 'showSeasonPeopleQuery',
  subject: 'a season of Silo (2023)',
  query: () => showSeasonPeopleQuery(SILO_SEASON_PARAMS),
  url: SILO_SEASON_PEOPLE_URL,
  response: ShowSiloPeopleResponseMock,
  mapped: ShowSiloPeopleMappedMock,
});
