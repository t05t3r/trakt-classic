import { SILO_EPISODE_PARAMS } from '$mocks/data/shows/SILO_EPISODE_PARAMS.ts';
import { SILO_EPISODE_PEOPLE_URL } from '$mocks/data/shows/SILO_EPISODE_PEOPLE_URL.ts';
import { EpisodeSiloPeopleMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloPeopleMappedMock.ts';
import { EpisodeSiloPeopleResponseMock } from '$mocks/data/summary/episodes/silo/response/EpisodeSiloPeopleResponseMock.ts';
import { describePeopleQuery } from '$test/beds/query/describePeopleQuery.ts';
import { episodePeopleQuery } from './episodePeopleQuery.ts';

describePeopleQuery({
  name: 'episodePeopleQuery',
  subject: 'a Silo (2023) episode',
  query: () => episodePeopleQuery(SILO_EPISODE_PARAMS),
  url: SILO_EPISODE_PEOPLE_URL,
  response: EpisodeSiloPeopleResponseMock,
  mapped: EpisodeSiloPeopleMappedMock,
});
