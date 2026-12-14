import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { PersonalListsResponseMock } from '$mocks/data/users/response/PersonalListsResponseMock.ts';
import type { ListResponse } from '@trakt/api';

export const HereticListsResponseMock: ListResponse[] = [
  {
    ...assertDefined(PersonalListsResponseMock.at(0)),
    'name': 'Heretics only',
    'description': 'This list contains Heretic',
    'share_link': 'https://trakt.tv/lists/1234',
    'comment_count': 5,
    'likes': 4161,
    'ids': {
      'trakt': 1234,
      'slug': 'heretics-only',
    },
  },
];
