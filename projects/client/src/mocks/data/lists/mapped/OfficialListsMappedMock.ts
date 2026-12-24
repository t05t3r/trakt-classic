import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { BRAND_MARK_PATH } from '$mocks/data/images/BRAND_MARK_PATH.ts';

export const OfficialListsMappedMock: MediaListSummary[] = [
  {
    'description': 'This is super official',
    'id': 2345,
    'key': 'list-2345',
    'likeCount': 4161,
    'commentCount': 5,
    'allowComments': true,
    'name': 'Official list',
    'slug': 'official-list',
    'count': 2,
    'sortBy': 'added',
    'sortHow': 'asc',
    'privacy': 'public',
    'displayNumbers': false,
    'user': {
      'username': 'Trakt',
      'id': 0,
      'key': 'user-0',
      'avatar': {
        'url': `/img/${BRAND_MARK_PATH}`,
      },
      'name': {
        'full': '',
        'first': '',
        'last': '',
      },
      'slug': null,
      'private': false,
      'isVip': false,
      'isDeleted': false,
      'isDirector': false,
      'about': undefined,
      'location': undefined,
      'joinedAt': null,
    },
    'posters': [],
    'createdAt': new Date('2018-07-29T10:16:22.000Z'),
    'updatedAt': new Date('2025-02-09T21:39:59.000Z'),
    'type': 'official',
  },
];
