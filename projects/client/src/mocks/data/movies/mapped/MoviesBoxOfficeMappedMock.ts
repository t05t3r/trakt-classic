import type { BoxOfficeMovie } from '$lib/requests/queries/movies/movieBoxOfficeQuery.ts';
import { BOX_OFFICE_ROWS } from '$mocks/data/movies/BOX_OFFICE_ROWS.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { MovieMatrixMappedMock } from '$mocks/data/summary/movies/matrix/MovieMatrixMappedMock.ts';

export const MoviesBoxOfficeMappedMock: BoxOfficeMovie[] = BOX_OFFICE_ROWS.map(
  ({ revenue, ids }, index) => ({
    ...(index % 2 === 0 ? MovieHereticMappedMock : MovieMatrixMappedMock),
    revenue,
    id: ids.trakt,
    key: `movie-${ids.trakt}`,
    slug: ids.slug,
    imdbId: ids.imdb,
    tmdbId: ids.tmdb,
    plexSlug: undefined,
  }),
);
