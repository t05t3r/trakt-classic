import { FOREIGN_LIST } from '$mocks/data/lists/FOREIGN_LIST.ts';
import { FOREIGN_LIST_ITEMS_URL } from '$mocks/data/lists/FOREIGN_LIST_ITEMS_URL.ts';
import { FOREIGN_LIST_PAGE_PATH } from '$mocks/data/lists/FOREIGN_LIST_PAGE_PATH.ts';
import { FOREIGN_LIST_PATH } from '$mocks/data/lists/FOREIGN_LIST_PATH.ts';
import { FOREIGN_LIST_URL } from '$mocks/data/lists/FOREIGN_LIST_URL.ts';
import { ForeignListItemsMappedMock } from '$mocks/data/lists/mapped/ForeignListItemsMappedMock.ts';
import { ForeignListSummaryMappedMock } from '$mocks/data/lists/mapped/ForeignListSummaryMappedMock.ts';
import { ForeignListItemsResponseMock } from '$mocks/data/lists/response/ForeignListItemsResponseMock.ts';
import { ForeignListSummaryResponseMock } from '$mocks/data/lists/response/ForeignListSummaryResponseMock.ts';

export const FOREIGN_LIST_CASE = {
  name: 'a foreign List',
  list: FOREIGN_LIST,
  pagePath: FOREIGN_LIST_PAGE_PATH,
  summaryRead: {
    url: FOREIGN_LIST_URL,
    // The SDK's personal-List summary route is `/`, hence the slash.
    path: `${FOREIGN_LIST_PATH}/`,
    response: ForeignListSummaryResponseMock,
    mapped: ForeignListSummaryMappedMock,
  },
  itemsRead: {
    url: FOREIGN_LIST_ITEMS_URL,
    path: `${FOREIGN_LIST_PATH}/items`,
    response: ForeignListItemsResponseMock,
    entries: ForeignListItemsMappedMock,
    page: { type: 'paginated', current: 1, total: 2, itemCount: 138 },
  },
} as const;
