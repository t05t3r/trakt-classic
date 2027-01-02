import type { ReactionType } from '#lib/requests/models/ReactionType.ts';

export const REACTION_EMOJI: Readonly<Record<ReactionType, string>> = {
  like: '👍',
  dislike: '👎',
  love: '❤️',
  laugh: '😂',
  shocked: '😱',
  bravo: '👏',
  spoiler: '🫣',
};
