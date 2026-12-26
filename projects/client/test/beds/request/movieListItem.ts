import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { ListedMoviesResponseMock } from '$mocks/data/lists/response/ListedMoviesResponseMock.ts';
import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import type { ListedMovieResponse } from '@trakt/api';

const ITEM = assertDefined(ListedMoviesResponseMock.at(0));

// Heretic under the id given, so two items are two movies; `itemId` is the row's own id in its list.
export function movieListItem(id: number, itemId = id): ListedMovieResponse {
  return {
    ...ITEM,
    id: itemId,
    movie: {
      ...MovieHereticResponseMock,
      ids: { ...MovieHereticResponseMock.ids, trakt: id },
    },
  };
}
