import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { PERSONAL_MEDIA_LIST } from '$mocks/data/lists/PERSONAL_MEDIA_LIST.ts';

export const ForeignListSummaryMappedMock: MediaListSummary = {
  ...PERSONAL_MEDIA_LIST,
  'id': 24680,
  'key': 'list-24680',
  'slug': 'digitally-released-series',
  'name': 'Digitally Released Series',
  'count': 138,
  'sortBy': 'released',
  'sortHow': 'desc',
  'displayNumbers': false,
};
