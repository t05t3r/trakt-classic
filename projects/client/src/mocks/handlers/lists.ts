import { LIST_LIKE_URL } from '$mocks/data/lists/LIST_LIKE_URL.ts';
import { OFFICIAL_LIST_ITEMS_URL } from '$mocks/data/lists/OFFICIAL_LIST_ITEMS_URL.ts';
import { OFFICIAL_LIST_SLUG_URL } from '$mocks/data/lists/OFFICIAL_LIST_SLUG_URL.ts';
import { OFFICIAL_LIST_URL } from '$mocks/data/lists/OFFICIAL_LIST_URL.ts';
import { OfficialListItemsResponseMock } from '$mocks/data/lists/response/OfficialListItemsResponseMock.ts';
import { OfficialListSummaryResponseMock } from '$mocks/data/lists/response/OfficialListSummaryResponseMock.ts';
import { PopularListsResponseMock } from '$mocks/data/lists/response/PopularListsResponseMock.ts';
import { POPULAR_LISTS_URL } from '$mocks/data/lists/POPULAR_LISTS_URL.ts';
import { pageHeaders } from '$mocks/pageHeaders.ts';
import { http, HttpResponse } from 'msw';

export const lists = [
  http.get(
    OFFICIAL_LIST_URL,
    () => HttpResponse.json(OfficialListSummaryResponseMock),
  ),
  http.get(
    OFFICIAL_LIST_SLUG_URL,
    () => HttpResponse.json(OfficialListSummaryResponseMock),
  ),
  http.get(
    OFFICIAL_LIST_ITEMS_URL,
    () =>
      HttpResponse.json(OfficialListItemsResponseMock, {
        headers: pageHeaders({
          itemCount: OfficialListItemsResponseMock.length,
        }),
      }),
  ),
  http.get(
    POPULAR_LISTS_URL,
    () =>
      HttpResponse.json(PopularListsResponseMock, {
        headers: pageHeaders({ itemCount: PopularListsResponseMock.length }),
      }),
  ),
  http.post(LIST_LIKE_URL, () => new HttpResponse(null, { status: 204 })),
  http.delete(LIST_LIKE_URL, () => new HttpResponse(null, { status: 204 })),
];
