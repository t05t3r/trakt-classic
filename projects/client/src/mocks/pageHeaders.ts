export type PageHeadersParams = {
  page?: number;
  pageCount?: number;
  itemCount?: number;
  trendingUserCount?: number;
  listTotalRuntime?: number;
  sortBy?: string;
  sortHow?: string;
};

function optionalHeader(name: string, value: string | number | undefined) {
  return value === undefined ? {} : { [name]: String(value) };
}

export function pageHeaders(
  {
    page = 1,
    pageCount = 1,
    itemCount,
    trendingUserCount,
    listTotalRuntime,
    sortBy,
    sortHow,
  }: PageHeadersParams = {},
): Record<string, string> {
  return {
    'x-pagination-page': String(page),
    'x-pagination-page-count': String(pageCount),
    ...optionalHeader('x-pagination-item-count', itemCount),
    ...optionalHeader('x-trending-user-count', trendingUserCount),
    ...optionalHeader('x-list-total-runtime', listTotalRuntime),
    ...optionalHeader('x-sort-by', sortBy),
    ...optionalHeader('x-sort-how', sortHow),
  };
}
