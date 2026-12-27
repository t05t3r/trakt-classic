import { http, HttpResponse } from 'msw';

import { COMMENT_REACTION_URL } from '$mocks/data/comments/COMMENT_REACTION_URL.ts';
import { COMMENT_REPORT_URL } from '$mocks/data/comments/COMMENT_REPORT_URL.ts';
import { COMMENT_URL } from '$mocks/data/comments/COMMENT_URL.ts';
import { SILO_EPISODE_COMMENT_REPLIES_URL } from '$mocks/data/shows/SILO_EPISODE_COMMENT_REPLIES_URL.ts';
import { EpisodeSiloCommentReplyResponseMock } from '$mocks/data/summary/episodes/silo/response/EpisodeSiloCommentReplyResponseMock.ts';

export const comments = [
  http.get(
    SILO_EPISODE_COMMENT_REPLIES_URL,
    () => {
      return HttpResponse.json(EpisodeSiloCommentReplyResponseMock);
    },
  ),
  http.post(
    COMMENT_REACTION_URL,
    () => new HttpResponse(null, { status: 204 }),
  ),
  http.delete(
    COMMENT_REACTION_URL,
    () => new HttpResponse(null, { status: 204 }),
  ),
  http.delete(COMMENT_URL, () => new HttpResponse(null, { status: 204 })),
  http.post(COMMENT_REPORT_URL, () => new HttpResponse(null, { status: 201 })),
];
