import { ForeignListSummaryResponseMock } from '$mocks/data/lists/response/ForeignListSummaryResponseMock.ts';
import { OfficialListSummaryResponseMock } from '$mocks/data/lists/response/OfficialListSummaryResponseMock.ts';
import type { ListResponse } from '@trakt/api';

const toPopularRow = (list: ListResponse) => ({
  like_count: list.likes,
  comment_count: list.comment_count,
  list,
});

export const PopularListsResponseMock = [
  toPopularRow(ForeignListSummaryResponseMock),
  toPopularRow(OfficialListSummaryResponseMock),
];
