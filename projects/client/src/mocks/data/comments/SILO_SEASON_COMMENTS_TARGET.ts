import type { DirectCommentTarget } from '$lib/requests/models/DirectCommentTarget.ts';
import { SILO_SEASON_PARAMS } from '$mocks/data/shows/SILO_SEASON_PARAMS.ts';

export const SILO_SEASON_COMMENTS_TARGET = {
  type: 'season',
  ...SILO_SEASON_PARAMS,
} satisfies DirectCommentTarget;
