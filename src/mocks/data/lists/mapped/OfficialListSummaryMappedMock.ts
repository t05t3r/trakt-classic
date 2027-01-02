import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { OFFICIAL_MEDIA_LIST } from '$mocks/data/lists/OFFICIAL_MEDIA_LIST.ts';

export const OfficialListSummaryMappedMock: MediaListSummary = {
  ...OFFICIAL_MEDIA_LIST,
  'id': 3456,
  'key': 'list-3456',
  'name': 'Heretic Collection',
  'slug': 'heretic-collection',
  'count': 3,
  'sortBy': 'rank',
  'sortHow': 'asc',
  'displayNumbers': true,
};
