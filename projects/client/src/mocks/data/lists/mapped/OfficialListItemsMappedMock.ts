import type { ListItem } from '$lib/requests/models/ListItem.ts';
import { ForeignListItemsMappedMock } from '$mocks/data/lists/mapped/ForeignListItemsMappedMock.ts';
import { MovieMatrixMappedMock } from '$mocks/data/summary/movies/matrix/MovieMatrixMappedMock.ts';

export const OfficialListItemsMappedMock: ListItem[] = [
  ...ForeignListItemsMappedMock,
  {
    'id': 1146014562,
    'key': 'movie-1146014562',
    'rank': 3,
    'notes': null,
    'listedAt': new Date('2024-12-27T21:34:14.000Z'),
    'type': 'movie',
    'entry': MovieMatrixMappedMock,
  },
];
