import type { MediaListsParams } from '$lib/requests/_internal/defineMediaListsQuery.ts';
import { movieListsQuery } from '$lib/requests/queries/movies/movieListsQuery.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';

export const movieListsQueryOf = (
  params: Omit<MediaListsParams, 'slug'>,
  slug = MovieHereticMappedMock.slug,
) => movieListsQuery({ slug, ...params });
