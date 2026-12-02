import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { PERSONAL_MEDIA_LIST } from '$mocks/data/lists/PERSONAL_MEDIA_LIST.ts';

// A second personal list of the same owner, so a spec can tell two rows apart.
export const SECOND_PERSONAL_MEDIA_LIST: MediaListSummary = {
  ...PERSONAL_MEDIA_LIST,
  id: 6789,
  key: 'list-6789',
  slug: 'watch-next',
  name: 'Watch next',
  description: 'The shows to start next.',
  count: 3,
};
