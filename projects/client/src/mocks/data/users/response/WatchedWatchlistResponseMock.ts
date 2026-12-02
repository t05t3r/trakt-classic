import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import { ShowDevsResponseMock } from '$mocks/data/summary/shows/devs/ShowDevsResponseMock.ts';
import { WATCHLIST_MOVIE_ROW } from '$mocks/data/sync/WATCHLIST_MOVIE_ROW.ts';
import { WATCHLIST_SHOW_ROW } from '$mocks/data/sync/WATCHLIST_SHOW_ROW.ts';

// The mocked history has played Heretic and every regular episode of Devs.
export const WatchedWatchlistResponseMock = [
  { ...WATCHLIST_MOVIE_ROW, movie: MovieHereticResponseMock },
  { ...WATCHLIST_SHOW_ROW, show: ShowDevsResponseMock },
];
