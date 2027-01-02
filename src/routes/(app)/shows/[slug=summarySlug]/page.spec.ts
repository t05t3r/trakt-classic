import { showSummaryQuery } from '#lib/requests/queries/shows/showSummaryQuery.ts';
import { SILO_SUMMARY_URL } from '#mocks/data/shows/SILO_SUMMARY_URL.ts';
import { ShowSiloMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describeSummaryRoute } from '#test/beds/summary/describeSummaryRoute.ts';
import { load, ssr } from './+page.ts';

describeSummaryRoute({
  name: 'load: show summary',
  load,
  ssr,
  query: showSummaryQuery,
  url: SILO_SUMMARY_URL,
  mapped: ShowSiloMappedMock,
});
