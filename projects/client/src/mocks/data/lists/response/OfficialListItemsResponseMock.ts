import { ForeignListItemsResponseMock } from '$mocks/data/lists/response/ForeignListItemsResponseMock.ts';
import { MovieMatrixResponseMock } from '$mocks/data/summary/movies/matrix/MovieMatrixResponseMock.ts';
import type { ListedAllResponse } from '@trakt/api';

// Every item of a three-item List, by rank.
export const OfficialListItemsResponseMock: ListedAllResponse[] = [
  ...ForeignListItemsResponseMock,
  {
    'rank': 3,
    'id': 1146014562,
    'listed_at': '2024-12-27T21:34:14.000Z',
    'notes': null,
    'type': 'movie',
    'movie': MovieMatrixResponseMock,
  },
];
