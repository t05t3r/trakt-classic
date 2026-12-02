import { OfficialListSummaryResponseMock } from '$mocks/data/lists/response/OfficialListSummaryResponseMock.ts';
import { OfficialListsResponseMock } from '$mocks/data/lists/response/OfficialListsResponseMock.ts';
import type { ListResponse } from '@trakt/api';

export const HereticCollectionListsResponseMock: ListResponse[] = [
  ...OfficialListsResponseMock,
  OfficialListSummaryResponseMock,
];
