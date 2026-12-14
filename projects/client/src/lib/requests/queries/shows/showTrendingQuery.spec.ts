import { SHOW_TRENDING_URL } from '$mocks/data/shows/SHOW_TRENDING_URL.ts';
import { SHOW_TRENDING_USER_COUNT } from '$mocks/data/shows/SHOW_TRENDING_USER_COUNT.ts';
import { ShowsTrendingMappedMock } from '$mocks/data/shows/mapped/ShowsTrendingMappedMock.ts';
import { ShowsTrendingResponseMock } from '$mocks/data/shows/response/ShowsTrendingResponseMock.ts';
import { describeDiscoverListQuery } from '$test/beds/query/describeDiscoverListQuery.ts';
import { showTrendingQuery } from './showTrendingQuery.ts';

describeDiscoverListQuery({
  name: 'showTrendingQuery',
  query: showTrendingQuery,
  url: SHOW_TRENDING_URL,
  response: ShowsTrendingResponseMock,
  mapped: ShowsTrendingMappedMock,
  trendingUserCount: SHOW_TRENDING_USER_COUNT,
});
