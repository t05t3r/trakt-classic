import { SILO_RELATED_URL } from '$mocks/data/shows/SILO_RELATED_URL.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { ShowSiloRelatedMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloRelatedMappedMock.ts';
import { ShowSiloRelatedResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloRelatedResponseMock.ts';
import { describeRelatedQuery } from '$test/beds/query/describeRelatedQuery.ts';
import { showRelatedQuery } from './showRelatedQuery.ts';

describeRelatedQuery({
  name: 'showRelatedQuery',
  subject: 'Silo (2023)',
  query: () => showRelatedQuery({ slug: ShowSiloMappedMock.slug }),
  url: SILO_RELATED_URL,
  response: ShowSiloRelatedResponseMock,
  mapped: ShowSiloRelatedMappedMock,
});
