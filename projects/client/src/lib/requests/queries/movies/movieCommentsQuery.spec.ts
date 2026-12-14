import { HERETIC_COMMENTS_URL } from '$mocks/data/movies/HERETIC_COMMENTS_URL.ts';
import { MovieHereticCommentsMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticCommentsMappedMock.ts';
import { MovieHereticCommentsResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticCommentsResponseMock.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { describeCommentsQuery } from '$test/beds/query/describeCommentsQuery.ts';
import { movieCommentsQuery } from './movieCommentsQuery.ts';

describeCommentsQuery({
  name: 'movieCommentsQuery',
  subject: 'a movie',
  query: () =>
    movieCommentsQuery({
      slug: MovieHereticMappedMock.slug,
      limit: 10,
      sort: 'likes',
    }),
  url: `${HERETIC_COMMENTS_URL}/likes`,
  response: MovieHereticCommentsResponseMock,
  mapped: MovieHereticCommentsMappedMock,
});
