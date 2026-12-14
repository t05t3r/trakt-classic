import { SILO_EPISODE_COMMENTS_URL } from '$mocks/data/shows/SILO_EPISODE_COMMENTS_URL.ts';
import { SILO_EPISODE_PARAMS } from '$mocks/data/shows/SILO_EPISODE_PARAMS.ts';
import { ShowSiloCommentsMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloCommentsMappedMock.ts';
import { ShowSiloCommentsResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloCommentsResponseMock.ts';
import { describeCommentsQuery } from '$test/beds/query/describeCommentsQuery.ts';
import { episodeCommentsQuery } from './episodeCommentsQuery.ts';

describeCommentsQuery({
  name: 'episodeCommentsQuery',
  subject: 'an episode',
  query: () =>
    episodeCommentsQuery({
      ...SILO_EPISODE_PARAMS,
      limit: 10,
      sort: 'likes',
    }),
  url: `${SILO_EPISODE_COMMENTS_URL}/likes`,
  response: ShowSiloCommentsResponseMock,
  mapped: ShowSiloCommentsMappedMock,
});
