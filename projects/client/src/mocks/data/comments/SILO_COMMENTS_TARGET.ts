import type { DirectCommentTarget } from '$lib/requests/models/DirectCommentTarget.ts';

export const SILO_COMMENTS_TARGET = {
  type: 'show',
  slug: 'silo',
} satisfies DirectCommentTarget;
