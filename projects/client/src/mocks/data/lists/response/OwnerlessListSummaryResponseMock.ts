import { ForeignListSummaryResponseMock } from '$mocks/data/lists/response/ForeignListSummaryResponseMock.ts';
import type { ListResponse } from '@trakt/api';

export const OwnerlessListSummaryResponseMock: ListResponse = {
  ...ForeignListSummaryResponseMock,
  'user': {
    ...ForeignListSummaryResponseMock.user,
    'ids': { ...ForeignListSummaryResponseMock.user.ids, 'slug': undefined },
  },
};
