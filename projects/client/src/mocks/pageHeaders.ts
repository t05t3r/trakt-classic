export type PageHeadersParams = {
  page?: number;
  pageCount?: number;
  itemCount?: number;
  trendingUserCount?: number;
  listTotalRuntime?: number;
};

function countHeader(name: string, count: number | undefined) {
  return count === undefined ? {} : { [name]: String(count) };
}

export function pageHeaders(
  {
    page = 1,
    pageCount = 1,
    itemCount,
    trendingUserCount,
    listTotalRuntime,
  }: PageHeadersParams = {},
): Record<string, string> {
  return {
    'x-pagination-page': String(page),
    'x-pagination-page-count': String(pageCount),
    ...countHeader('x-pagination-item-count', itemCount),
    ...countHeader('x-trending-user-count', trendingUserCount),
    ...countHeader('x-list-total-runtime', listTotalRuntime),
  };
}
