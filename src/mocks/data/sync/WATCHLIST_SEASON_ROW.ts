import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { WatchlistPreviewResponseMock } from '#mocks/data/sync/response/WatchlistPreviewResponseMock.ts';

export const WATCHLIST_SEASON_ROW = assertDefined(
  WatchlistPreviewResponseMock.find((row) => row.type === 'season'),
);
