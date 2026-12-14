import type { FilterParams } from '$lib/requests/models/FilterParams.ts';

export function toIgnoreWatchedFilter(
  hidesWatched: boolean,
): FilterParams['filter'] {
  return hidesWatched ? { ignore_watched: true } : undefined;
}
