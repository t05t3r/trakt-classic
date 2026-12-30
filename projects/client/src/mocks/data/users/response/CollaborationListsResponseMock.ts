import { ForeignListSummaryResponseMock } from '$mocks/data/lists/response/ForeignListSummaryResponseMock.ts';
import type { ListResponse } from '@trakt/api';

export const CollaborationListsResponseMock: ListResponse[] = [
  {
    ...ForeignListSummaryResponseMock,
    'name': 'Precinct 41 Movie Nights',
    'description': 'Everyone adds one',
    'privacy': 'private',
    'share_link': 'https://trakt.tv/lists/97531',
    'item_count': 12,
    'total_runtime': 1400,
    'ids': {
      'trakt': 97531,
      'slug': 'precinct-41-movie-nights',
    },
  },
];
