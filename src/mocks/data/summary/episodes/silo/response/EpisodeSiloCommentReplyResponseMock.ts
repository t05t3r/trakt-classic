import type { CommentWithReactions } from '$mocks/data/comments/CommentWithReactions.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { ShowSiloCommentsResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloCommentsResponseMock.ts';
import { UserProfileHarryResponseMock } from '$mocks/data/users/response/UserProfileHarryResponseMock.ts';

export const EpisodeSiloCommentReplyResponseMock: CommentWithReactions[] = [
  {
    'id': 421,
    'comment': 'This is a reply to another comment.',
    'gif': {
      'url':
        'https://static.klipy.com/ii/8ce8357c78ea940b9c2015daf05ce1a5/ea/72/WGDcNWlt.gif',
      'slug': 'WGDcNWlt',
    },
    'spoiler': false,
    'review': false,
    'parent_id': assertDefined(ShowSiloCommentsResponseMock.at(0)).id,
    'created_at': '2023-03-11T06:25:15.000Z',
    'updated_at': '2023-03-11T06:25:15.000Z',
    'replies': 0,
    'likes': 1,
    'user_rating': null,
    'user_stats': {
      'rating': null,
      'play_count': 11,
      'completed_count': 11,
    },
    'user': UserProfileHarryResponseMock,
    'reactions': {
      'reaction_count': 1,
      'user_count': 1,
      'distribution': {
        'love': 0,
        'like': 1,
        'spoiler': 0,
        'laugh': 0,
        'bravo': 0,
        'dislike': 0,
        'shocked': 0,
      },
    },
  },
];
