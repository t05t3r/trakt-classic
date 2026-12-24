import { ForeignListSummaryResponseMock } from '$mocks/data/lists/response/ForeignListSummaryResponseMock.ts';
import { OfficialListSummaryResponseMock } from '$mocks/data/lists/response/OfficialListSummaryResponseMock.ts';
import type { ListResponse } from '@trakt/api';

type LikedListResponse = {
  liked_at: string;
  type: 'list';
  list: ListResponse;
};

export const LikedListsResponseMock: LikedListResponse[] = [
  {
    'liked_at': '2025-01-14T18:22:05.000Z',
    'type': 'list',
    'list': ForeignListSummaryResponseMock,
  },
  {
    'liked_at': '2024-11-02T09:41:37.000Z',
    'type': 'list',
    'list': OfficialListSummaryResponseMock,
  },
];
