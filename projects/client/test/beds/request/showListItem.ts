import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { ListedShowsResponseMock } from '$mocks/data/lists/response/ListedShowsResponseMock.ts';
import { siloUnderId } from '$test/beds/request/siloUnderId.ts';
import type { ListedShowResponse, ShowResponse } from '@trakt/api';

const ITEM = assertDefined(ListedShowsResponseMock.at(0));

export function showListItem(
  id: number,
  show?: Partial<ShowResponse>,
): ListedShowResponse {
  return { ...ITEM, show: siloUnderId(id, show) };
}
