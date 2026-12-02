import { OfficialListItemsMappedMock } from '$mocks/data/lists/mapped/OfficialListItemsMappedMock.ts';
import { OfficialListSummaryMappedMock } from '$mocks/data/lists/mapped/OfficialListSummaryMappedMock.ts';
import { OFFICIAL_LIST } from '$mocks/data/lists/OFFICIAL_LIST.ts';
import { OFFICIAL_LIST_ITEMS_URL } from '$mocks/data/lists/OFFICIAL_LIST_ITEMS_URL.ts';
import { OFFICIAL_LIST_PAGE_PATH } from '$mocks/data/lists/OFFICIAL_LIST_PAGE_PATH.ts';
import { OFFICIAL_LIST_PATH } from '$mocks/data/lists/OFFICIAL_LIST_PATH.ts';
import { OFFICIAL_LIST_URL } from '$mocks/data/lists/OFFICIAL_LIST_URL.ts';
import { OfficialListItemsResponseMock } from '$mocks/data/lists/response/OfficialListItemsResponseMock.ts';
import { OfficialListSummaryResponseMock } from '$mocks/data/lists/response/OfficialListSummaryResponseMock.ts';

export const OFFICIAL_LIST_CASE = {
  name: 'an official List',
  list: OFFICIAL_LIST,
  pagePath: OFFICIAL_LIST_PAGE_PATH,
  summaryRead: {
    url: OFFICIAL_LIST_URL,
    path: OFFICIAL_LIST_PATH,
    response: OfficialListSummaryResponseMock,
    mapped: OfficialListSummaryMappedMock,
  },
  itemsRead: {
    url: OFFICIAL_LIST_ITEMS_URL,
    path: `${OFFICIAL_LIST_PATH}/items`,
    response: OfficialListItemsResponseMock,
    entries: OfficialListItemsMappedMock,
    page: { type: 'paginated', current: 1, total: 1, itemCount: 3 },
  },
} as const;
