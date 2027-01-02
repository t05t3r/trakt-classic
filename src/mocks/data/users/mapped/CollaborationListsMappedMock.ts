import type { MediaListSummary } from '#lib/requests/models/MediaListSummary.ts';
import { ForeignListSummaryMappedMock } from '#mocks/data/lists/mapped/ForeignListSummaryMappedMock.ts';

export const CollaborationListsMappedMock: MediaListSummary[] = [
  {
    ...ForeignListSummaryMappedMock,
    'id': 97531,
    'key': 'list-97531',
    'slug': 'precinct-41-movie-nights',
    'name': 'Precinct 41 Movie Nights',
    'description': 'Everyone adds one',
    'privacy': 'private',
    'count': 12,
    'totalRuntime': 1400,
  },
];
