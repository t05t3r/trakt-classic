import { HERETIC_RELATED_URL } from '$mocks/data/movies/HERETIC_RELATED_URL.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { MovieHereticRelatedMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticRelatedMappedMock.ts';
import { MovieHereticRelatedResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticRelatedResponseMock.ts';
import { describeRelatedQuery } from '$test/beds/query/describeRelatedQuery.ts';
import { movieRelatedQuery } from './movieRelatedQuery.ts';

describeRelatedQuery({
  name: 'movieRelatedQuery',
  subject: 'Heretic (2024)',
  query: () => movieRelatedQuery({ slug: MovieHereticMappedMock.slug }),
  url: HERETIC_RELATED_URL,
  response: MovieHereticRelatedResponseMock,
  mapped: MovieHereticRelatedMappedMock,
});
