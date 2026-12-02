import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { OfficialListsResponseMock } from '$mocks/data/lists/response/OfficialListsResponseMock.ts';
import type { ListResponse } from '@trakt/api';

// The Heretic movie's collection serves this list too, so an edit reaches the movie's specs.
export const OfficialListSummaryResponseMock: ListResponse = {
  ...assertDefined(OfficialListsResponseMock.at(0)),
  'name': 'Heretic Collection',
  'share_link': 'https://trakt.tv/lists/3456',
  'display_numbers': true,
  'sort_by': 'rank',
  'sort_how': 'asc',
  'item_count': 3,
  'ids': {
    'trakt': 3456,
    'slug': 'heretic-collection',
  },
};
