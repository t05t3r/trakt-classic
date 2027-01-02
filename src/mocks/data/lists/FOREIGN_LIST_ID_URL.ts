import { FOREIGN_LIST } from '$mocks/data/lists/FOREIGN_LIST.ts';
import { ForeignListSummaryResponseMock } from '$mocks/data/lists/response/ForeignListSummaryResponseMock.ts';

export const FOREIGN_LIST_ID_URL =
  `http://localhost/users/${FOREIGN_LIST.user}/lists/${ForeignListSummaryResponseMock.ids.trakt}`;
