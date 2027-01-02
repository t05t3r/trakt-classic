import { SILO_EPISODE_PARAMS } from '#mocks/data/shows/SILO_EPISODE_PARAMS.ts';
import { SILO_EPISODE_PEOPLE_URL } from '#mocks/data/shows/SILO_EPISODE_PEOPLE_URL.ts';
import { EpisodeSiloPeopleMappedMock } from '#mocks/data/summary/episodes/silo/mapped/EpisodeSiloPeopleMappedMock.ts';
import { EpisodeSiloPeopleResponseMock } from '#mocks/data/summary/episodes/silo/response/EpisodeSiloPeopleResponseMock.ts';
import { describeExtendedQuery } from '#test/beds/query/describeExtendedQuery.ts';
import { episodePeopleQuery } from './episodePeopleQuery.ts';

describeExtendedQuery({
  name: 'episodePeopleQuery',
  subject: 'people for a Silo (2023) episode',
  query: () => episodePeopleQuery(SILO_EPISODE_PARAMS),
  extended: 'images,guest_stars',
  url: SILO_EPISODE_PEOPLE_URL,
  response: EpisodeSiloPeopleResponseMock,
  mapped: EpisodeSiloPeopleMappedMock,
});
