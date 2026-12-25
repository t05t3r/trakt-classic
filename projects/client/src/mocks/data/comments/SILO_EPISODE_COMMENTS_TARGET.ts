import type { DirectCommentTarget } from '$lib/requests/models/DirectCommentTarget.ts';
import { SILO_EPISODE_PARAMS } from '$mocks/data/shows/SILO_EPISODE_PARAMS.ts';

export const SILO_EPISODE_COMMENTS_TARGET = {
  type: 'episode',
  ...SILO_EPISODE_PARAMS,
} satisfies DirectCommentTarget;
