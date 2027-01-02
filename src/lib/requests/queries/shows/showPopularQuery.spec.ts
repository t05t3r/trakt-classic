import { SHOW_POPULAR_URL } from '$mocks/data/shows/SHOW_POPULAR_URL.ts';
import { ShowsPopularMappedMock } from '$mocks/data/shows/mapped/ShowsPopularMappedMock.ts';
import { ShowsPopularResponseMock } from '$mocks/data/shows/response/ShowsPopularResponseMock.ts';
import { describeDiscoverListQuery } from '$test/beds/query/describeDiscoverListQuery.ts';
import { showPopularQuery } from './showPopularQuery.ts';

describeDiscoverListQuery({
  name: 'showPopularQuery',
  query: showPopularQuery,
  url: SHOW_POPULAR_URL,
  response: ShowsPopularResponseMock,
  mapped: ShowsPopularMappedMock,
});
