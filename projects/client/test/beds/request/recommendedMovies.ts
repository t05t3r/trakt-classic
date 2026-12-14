import type { RecommendationsMovieResponse } from '$lib/requests/models/RecommendationsResponse.ts';
import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';

// Heretic under `count` ids and titles of its own: "Movie 1" is `movie-1`, trakt id 2000.
export function recommendedMovies(
  count: number,
): RecommendationsMovieResponse {
  return Array.from({ length: count }, (_, index) => ({
    movie: {
      ...MovieHereticResponseMock,
      title: `Movie ${index + 1}`,
      ids: {
        ...MovieHereticResponseMock.ids,
        trakt: 2000 + index,
        slug: `movie-${index + 1}`,
      },
    },
    score: 8.5,
    sources: [],
  }));
}
