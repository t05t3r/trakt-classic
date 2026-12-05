import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import type { CalendarMovieResponse } from '@trakt/api';

export const CalendarMoviesResponseMock: CalendarMovieResponse[] = [
  {
    'released': '2024-11-08',
    'movie': MovieHereticResponseMock,
  },
];
