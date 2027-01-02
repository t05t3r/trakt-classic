import { toMediaCard } from '$lib/features/media-card/toMediaCard.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { ShowDevsMappedMock } from '$mocks/data/summary/shows/devs/ShowDevsMappedMock.ts';

// Heretic under Devs's id: a card that is not a show, though its id is a dropped show's.
export const DEVS_ID_MOVIE_CARD = {
  card: toMediaCard({
    type: 'movie',
    movie: { ...MovieHereticMappedMock, id: ShowDevsMappedMock.id },
  }),
};
