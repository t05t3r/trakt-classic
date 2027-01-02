import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { ListedMoviesResponseMock } from '$mocks/data/lists/response/ListedMoviesResponseMock.ts';
import { ListedShowsResponseMock } from '$mocks/data/lists/response/ListedShowsResponseMock.ts';
import type { ListedAllResponse } from '@trakt/api';

// Two rows of the first page of a List sorted by release, newest first.
export const ForeignListItemsResponseMock: ListedAllResponse[] = [
  ...ListedMoviesResponseMock,
  { ...assertDefined(ListedShowsResponseMock.at(0)), 'rank': 2 },
];
