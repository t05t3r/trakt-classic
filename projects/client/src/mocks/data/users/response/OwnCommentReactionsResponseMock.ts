import type { ReactedCommentResponse } from '@trakt/api';

// The SDK types a reaction without its emoji.
type OwnCommentReactionResponse = ReactedCommentResponse & {
  reaction: { emoji: string };
};

export const OwnCommentReactionsResponseMock: ReadonlyArray<
  OwnCommentReactionResponse
> = [
  {
    'reacted_at': '2025-03-04T18:20:00.000Z',
    'reaction': { 'type': 'like', 'emoji': '👍' },
    'type': 'comment',
    'comment': { 'id': 1001 },
  },
  {
    'reacted_at': '2025-02-01T09:05:30.000Z',
    'reaction': { 'type': 'laugh', 'emoji': '😂' },
    'type': 'comment',
    'comment': { 'id': 1002 },
  },
];
