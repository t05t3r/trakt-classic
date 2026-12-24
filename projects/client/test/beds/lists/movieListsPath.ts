import type { TitleListsType } from '$lib/requests/models/TitleListsType.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';

export const movieListsPath = (
  type?: TitleListsType,
  slug = MovieHereticMappedMock.slug,
) => UrlBuilder.titleLists(UrlBuilder.movie(slug), type);
