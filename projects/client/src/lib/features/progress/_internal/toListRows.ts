import type { ProgressListEntry } from '$lib/features/progress/ProgressReading.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';

export type ListShows = Readonly<{
  ids: ReadonlySet<number>;
  // The shows that get a row even when the served progress lacks them.
  addable: ReadonlyArray<ShowEntry>;
}>;

type ToListRowsParams = {
  served: ReadonlyArray<ProgressListEntry>;
  list: ListShows;
};

const toAddedRow = (show: ShowEntry): ProgressListEntry => ({
  show,
  total: show.episode.count,
  completed: 0,
  minutesLeft: show.totalRuntime,
  lastWatchedAt: null,
  plays: 0,
  minutesWatched: 0,
  nextEpisode: null,
  lastEpisode: null,
  isAdded: true,
});

export function toListRows(
  { served, list: { ids, addable } }: ToListRowsParams,
): ReadonlyArray<ProgressListEntry> {
  const servedIds = new Set(served.map(({ show }) => show.id));

  return [
    ...served.filter(({ show }) => ids.has(show.id)),
    ...addable.filter(({ id }) => !servedIds.has(id)).map(toAddedRow),
  ];
}
