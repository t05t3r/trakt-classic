import { RecommendedShowsMappedMock } from '$mocks/data/recommendations/mapped/RecommendedShowsMappedMock.ts';
import { RecommendedShowsResponseMock } from '$mocks/data/recommendations/response/RecommendedShowsResponseMock.ts';
import { RECOMMENDED_SHOWS_URL } from '$mocks/data/recommendations/RECOMMENDED_SHOWS_URL.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import { describeRecommendedQuery } from '$test/beds/query/describeRecommendedQuery.ts';
import { recommendedShowsQuery } from './recommendedShowsQuery.ts';

describeRecommendedQuery({
  name: 'recommendedShowsQuery',
  media: { key: 'show', summary: ShowSiloResponseMock },
  query: recommendedShowsQuery,
  url: RECOMMENDED_SHOWS_URL,
  response: RecommendedShowsResponseMock,
  mapped: RecommendedShowsMappedMock,
});
