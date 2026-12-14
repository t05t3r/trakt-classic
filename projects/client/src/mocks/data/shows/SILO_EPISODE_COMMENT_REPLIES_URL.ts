import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { ShowSiloCommentsResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloCommentsResponseMock.ts';

export const SILO_EPISODE_COMMENT_REPLIES_URL = `http://localhost/comments/${
  assertDefined(ShowSiloCommentsResponseMock.at(0)).id
}/replies`;
