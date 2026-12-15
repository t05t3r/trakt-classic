import type { TargetMediaType } from '$lib/requests/models/TargetMediaType.ts';
import type { RemoveRatingsParams } from '@trakt/api';

export function toRemoveRatingsPayload(
  type: TargetMediaType,
  traktIds: ReadonlyArray<number>,
): RemoveRatingsParams {
  const entries = traktIds.map((trakt) => ({ ids: { trakt } }));

  switch (type) {
    case 'movie':
      return { movies: entries };
    case 'show':
      return { shows: entries };
    case 'season':
      return { seasons: entries };
    case 'episode':
      return { episodes: entries };
  }
}
