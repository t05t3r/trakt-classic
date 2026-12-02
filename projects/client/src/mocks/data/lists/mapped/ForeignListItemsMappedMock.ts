import type { ListItem } from '$lib/requests/models/ListItem.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';

export const ForeignListItemsMappedMock: ListItem[] = [
  {
    'id': 1146014560,
    'key': 'movie-1146014560',
    'rank': 1,
    'notes': null,
    'listedAt': new Date('2024-12-27T21:34:14.000Z'),
    'type': 'movie',
    'entry': MovieHereticMappedMock,
  },
  {
    'id': 1234,
    'key': 'show-1234',
    'rank': 2,
    'notes': null,
    'listedAt': new Date('2024-12-27T21:34:14.000Z'),
    'type': 'show',
    'entry': ShowSiloMappedMock,
  },
];
