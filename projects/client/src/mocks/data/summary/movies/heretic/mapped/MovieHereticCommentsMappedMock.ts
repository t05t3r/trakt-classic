import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import { UserProfileHarryMappedMock } from '$mocks/data/users/mapped/UserProfileHarryMappedMock.ts';

export const MovieHereticCommentsMappedMock: MediaComment[] = [
  {
    'comment':
      'This all could have been avoided if he just started a podcast like a normal dude',
    'gif': null,
    'createdAt': new Date('2024-11-08T06:21:26.000Z'),
    'id': 1337,
    'key': 'comment-1337',
    'isReview': false,
    'isSpoiler': false,
    'parentId': 0,
    'replyCount': 1,
    'reactions': [
      { 'type': 'like', 'count': 102 },
      { 'type': 'dislike', 'count': 0 },
      { 'type': 'love', 'count': 4 },
      { 'type': 'laugh', 'count': 17 },
      { 'type': 'shocked', 'count': 0 },
      { 'type': 'bravo', 'count': 0 },
      { 'type': 'spoiler', 'count': 0 },
    ],
    'updatedAt': new Date('2024-11-08T06:21:26.000Z'),
    'user': {
      ...UserProfileHarryMappedMock,
      'stats': {
        'completedCount': 1,
        'playCount': 1,
        'rating': 8,
      },
    },
  },
];
