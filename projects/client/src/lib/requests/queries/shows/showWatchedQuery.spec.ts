import { SHOW_WATCHED_URL } from '$mocks/data/shows/SHOW_WATCHED_URL.ts';
import { ShowsWatchedMappedMock } from '$mocks/data/shows/mapped/ShowsWatchedMappedMock.ts';
import { ShowsWatchedResponseMock } from '$mocks/data/shows/response/ShowsWatchedResponseMock.ts';
import { describeDiscoverListQuery } from '$test/beds/query/describeDiscoverListQuery.ts';
import { showWatchedQuery } from './showWatchedQuery.ts';

describeDiscoverListQuery({
  name: 'showWatchedQuery',
  query: showWatchedQuery,
  url: SHOW_WATCHED_URL,
  response: ShowsWatchedResponseMock,
  mapped: ShowsWatchedMappedMock,
  periodPath: (period) => `/shows/watched/${period}`,
});
