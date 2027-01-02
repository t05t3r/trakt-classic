import { HERETIC_SUMMARY_URL } from '$mocks/data/movies/HERETIC_SUMMARY_URL.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import { describeSummaryQuery } from '$test/beds/query/describeSummaryQuery.ts';
import { movieSummaryQuery } from './movieSummaryQuery.ts';

describeSummaryQuery({
  name: 'movieSummaryQuery',
  subject: 'Heretic (2024)',
  query: () => movieSummaryQuery({ slug: MovieHereticMappedMock.slug }),
  url: HERETIC_SUMMARY_URL,
  response: MovieHereticResponseMock,
  mapped: MovieHereticMappedMock,
});
