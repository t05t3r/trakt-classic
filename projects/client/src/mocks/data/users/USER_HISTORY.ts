import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import { WatchedMoviesMappedMock } from '$mocks/data/users/mapped/WatchedMoviesMappedMock.ts';
import { WatchedShowsMappedMock } from '$mocks/data/users/mapped/WatchedShowsMappedMock.ts';

// Silo's history holds one play of 1x01 (id 1); Devs's, all eight regular episodes; Heretic, one play.
export const USER_HISTORY: UserHistory = {
  movies: new Map(WatchedMoviesMappedMock.map((movie) => [movie.id, movie])),
  shows: new Map(WatchedShowsMappedMock.map((show) => [show.id, show])),
};
