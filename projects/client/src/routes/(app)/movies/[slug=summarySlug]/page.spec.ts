import { movieSummaryQuery } from '$lib/requests/queries/movies/movieSummaryQuery.ts';
import { HERETIC_SUMMARY_URL } from '$mocks/data/movies/HERETIC_SUMMARY_URL.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { describeSummaryRoute } from '$test/beds/summary/describeSummaryRoute.ts';
import { load, ssr } from './+page.ts';

describeSummaryRoute({
  name: 'load: movie summary',
  load,
  ssr,
  query: movieSummaryQuery,
  url: HERETIC_SUMMARY_URL,
  mapped: MovieHereticMappedMock,
});
