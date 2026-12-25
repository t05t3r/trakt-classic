import type { OwnCommentReaction } from '$lib/features/auth/queries/currentUserCommentReactionsQuery.ts';

export const OwnCommentReactionsMappedMock: ReadonlyArray<OwnCommentReaction> =
  [
    { 'id': 1001, 'type': 'like' },
    { 'id': 1002, 'type': 'laugh' },
  ];
