import type { TitleEntry } from '$lib/requests/models/TitleEntry.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';

export const HERETIC_ENTRY: TitleEntry = {
  type: 'movie',
  entry: MovieHereticMappedMock,
};
