import { MOVIE_ONE_HIDE_URL } from '$mocks/data/recommendations/MOVIE_ONE_HIDE_URL.ts';
import { toRequestLabel } from '$mocks/toRequestLabel.ts';

// The hide of "Movie 1" as `recordWrites` lists it.
export const MOVIE_ONE_HIDE_WRITE = toRequestLabel(
  'DELETE',
  MOVIE_ONE_HIDE_URL,
);
