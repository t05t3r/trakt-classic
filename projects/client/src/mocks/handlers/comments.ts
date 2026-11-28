import { http, HttpResponse } from 'msw';

import { SILO_EPISODE_COMMENT_REPLIES_URL } from '$mocks/data/shows/SILO_EPISODE_COMMENT_REPLIES_URL.ts';
import { EpisodeSiloCommentReplyResponseMock } from '$mocks/data/summary/episodes/silo/response/EpisodeSiloCommentReplyResponseMock.ts';

export const comments = [
  http.get(
    SILO_EPISODE_COMMENT_REPLIES_URL,
    () => {
      return HttpResponse.json(EpisodeSiloCommentReplyResponseMock);
    },
  ),
];
