import { SILO_SUMMARY_URL } from '$mocks/data/shows/SILO_SUMMARY_URL.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import { describeSummaryQuery } from '$test/beds/query/describeSummaryQuery.ts';
import { showSummaryQuery } from './showSummaryQuery.ts';

describeSummaryQuery({
  name: 'showSummaryQuery',
  subject: 'Silo (2023)',
  query: () => showSummaryQuery({ slug: ShowSiloMappedMock.slug }),
  url: SILO_SUMMARY_URL,
  response: ShowSiloResponseMock,
  mapped: ShowSiloMappedMock,
});
