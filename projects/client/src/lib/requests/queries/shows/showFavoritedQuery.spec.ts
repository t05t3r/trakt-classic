import { SHOW_FAVORITED_URL } from '$mocks/data/shows/SHOW_FAVORITED_URL.ts';
import { ShowsFavoritedMappedMock } from '$mocks/data/shows/mapped/ShowsFavoritedMappedMock.ts';
import { ShowsFavoritedResponseMock } from '$mocks/data/shows/response/ShowsFavoritedResponseMock.ts';
import { describeDiscoverListQuery } from '$test/beds/query/describeDiscoverListQuery.ts';
import { showFavoritedQuery } from './showFavoritedQuery.ts';

describeDiscoverListQuery({
  name: 'showFavoritedQuery',
  query: showFavoritedQuery,
  url: SHOW_FAVORITED_URL,
  response: ShowsFavoritedResponseMock,
  mapped: ShowsFavoritedMappedMock,
  periodPath: (period) => `/shows/favorited/${period}`,
});
