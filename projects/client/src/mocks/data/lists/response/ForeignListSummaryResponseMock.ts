import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { SiloListsResponseMock } from '$mocks/data/summary/shows/silo/response/SiloListsResponseMock.ts';
import type { ListResponse } from '@trakt/api';

export const ForeignListSummaryResponseMock: ListResponse = {
  ...assertDefined(SiloListsResponseMock.at(0)),
  'name': 'Digitally Released Series',
  'share_link': 'https://trakt.tv/lists/24680',
  'display_numbers': false,
  'sort_by': 'released',
  'sort_how': 'desc',
  'item_count': 138,
  'ids': {
    'trakt': 24680,
    'slug': 'digitally-released-series',
  },
};
