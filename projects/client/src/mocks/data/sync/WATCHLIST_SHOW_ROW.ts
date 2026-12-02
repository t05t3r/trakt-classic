import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { WatchlistPreviewResponseMock } from '$mocks/data/sync/response/WatchlistPreviewResponseMock.ts';

export const WATCHLIST_SHOW_ROW = assertDefined(
  WatchlistPreviewResponseMock.find((row) => row.type === 'show'),
);
