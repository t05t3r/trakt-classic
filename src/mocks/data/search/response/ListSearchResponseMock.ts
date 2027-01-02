import { ForeignListSummaryResponseMock } from '$mocks/data/lists/response/ForeignListSummaryResponseMock.ts';
import { OfficialListSummaryResponseMock } from '$mocks/data/lists/response/OfficialListSummaryResponseMock.ts';
import type { SearchResultResponse } from '@trakt/api';

// The personal List holds the official one's slug, as the API's colliding slugs do.
export const ListSearchResponseMock: SearchResultResponse[] = [
  {
    type: 'list',
    score: 1000,
    list: {
      ...ForeignListSummaryResponseMock,
      ids: {
        ...ForeignListSummaryResponseMock.ids,
        slug: OfficialListSummaryResponseMock.ids.slug,
      },
    },
  },
  {
    type: 'list',
    score: 500,
    list: OfficialListSummaryResponseMock,
  },
];
