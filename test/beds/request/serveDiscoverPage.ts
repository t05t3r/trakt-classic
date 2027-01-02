import { DISCOVER_PAGE_SIZE } from '#lib/utils/DISCOVER_PAGE_SIZE.ts';
import { FIRST_PAGE } from '#lib/utils/FIRST_PAGE.ts';
import type { PageHeadersParams } from '#mocks/pageHeaders.ts';
import { MovieHereticResponseMock } from '#mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import { pageIds } from '#test/beds/request/pageIds.ts';
import { servePaged } from '#test/beds/request/servePaged.ts';
import type { JsonBodyType } from 'msw';

type DiscoverRowIds = { trakt: number; slug: string };

type ServeDiscoverPageParams = PageHeadersParams & {
  url: string;
  row?: (ids: DiscoverRowIds) => JsonBodyType;
};

const trendingMovieRow = (ids: DiscoverRowIds) => ({
  watchers: 1,
  movie: {
    ...MovieHereticResponseMock,
    ids: { ...MovieHereticResponseMock.ids, ...ids },
  },
});

export function serveDiscoverPage({
  url,
  row = trendingMovieRow,
  ...meta
}: ServeDiscoverPageParams): void {
  const body = pageIds({
    page: meta.page ?? FIRST_PAGE,
    pageSize: DISCOVER_PAGE_SIZE,
  }).map((trakt) => row({ trakt, slug: `discover-${trakt}` }));

  servePaged({ url, body, ...meta });
}
