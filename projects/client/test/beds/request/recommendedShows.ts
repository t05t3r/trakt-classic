import type { RecommendationsShowResponse } from '$lib/requests/models/RecommendationsResponse.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';

// Silo under `count` ids and titles of its own: "Show 1" is `show-1`, trakt id 1000.
export function recommendedShows(count: number): RecommendationsShowResponse {
  return Array.from({ length: count }, (_, index) => ({
    show: {
      ...ShowSiloResponseMock,
      title: `Show ${index + 1}`,
      ids: {
        ...ShowSiloResponseMock.ids,
        trakt: 1000 + index,
        slug: `show-${index + 1}`,
      },
    },
    score: 8.5,
    sources: [],
  }));
}
