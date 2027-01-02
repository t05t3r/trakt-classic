import { ListSearchMappedMock } from '$mocks/data/search/mapped/ListSearchMappedMock.ts';
import { ListSearchResponseMock } from '$mocks/data/search/response/ListSearchResponseMock.ts';
import { describeSearchQuery } from '$test/beds/query/describeSearchQuery.ts';
import { searchListsQuery } from './searchListsQuery.ts';

describeSearchQuery({
  name: 'searchListsQuery',
  query: searchListsQuery,
  path: '/search/list',
  response: ListSearchResponseMock,
  mapped: ListSearchMappedMock,
});
