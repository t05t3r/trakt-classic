import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { WatchlistPreviewResponseMock } from '$mocks/data/sync/response/WatchlistPreviewResponseMock.ts';
import { WatchedWatchlistResponseMock } from '$mocks/data/users/response/WatchedWatchlistResponseMock.ts';

// The played Heretic and Devs, then Se7en, which the mocked history has not played.
export const PartlyWatchedWatchlistResponseMock = [
  ...WatchedWatchlistResponseMock,
  assertDefined(WatchlistPreviewResponseMock.at(1)),
];
