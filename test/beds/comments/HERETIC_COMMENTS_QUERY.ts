import { mediaCommentsQuery } from '#lib/requests/queries/comments/mediaCommentsQuery.ts';
import { HERETIC_ADDRESS } from '#mocks/data/movies/HERETIC_ADDRESS.ts';

export const HERETIC_COMMENTS_QUERY = mediaCommentsQuery({
  target: HERETIC_ADDRESS,
  sort: 'likes',
  language: 'all',
  limit: 10,
});
