import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import type { ShowResponse } from '@trakt/api';

// Silo under the id given, so two ids are two shows, with the fields given over its own.
export function siloUnderId(
  id: number,
  show: Partial<ShowResponse> = {},
): ShowResponse {
  return {
    ...ShowSiloResponseMock,
    ...show,
    ids: { ...ShowSiloResponseMock.ids, trakt: id },
  };
}
