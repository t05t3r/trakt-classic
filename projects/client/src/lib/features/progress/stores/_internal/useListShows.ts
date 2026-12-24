import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { NeverEmptyStatus } from '$lib/components/feedback/SectionStatus.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type { ProgressListFilter } from '$lib/features/lists/ProgressListFilter.ts';
import type { ListShows } from '$lib/features/progress/_internal/toListRows.ts';
import { useHiddenSeasonShowIds } from '$lib/features/progress/stores/_internal/useHiddenSeasonShowIds.ts';
import { toFailedStatus } from '$lib/features/query/toFailedStatus.ts';
import { useSnapshotStatus } from '$lib/features/query/useSnapshot.ts';
import type { ListItem } from '$lib/requests/models/ListItem.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import { listItemsQuery } from '$lib/requests/queries/lists/listItemsQuery.ts';
import { dedupe } from '$lib/utils/array/dedupe.ts';
import { FIRST_PAGE } from '$lib/utils/FIRST_PAGE.ts';
import { combineLatest, map, type Observable } from 'rxjs';

// A List may hold one show twice, and a show has one row.
const toShows = (items: ReadonlyArray<ListItem>): ReadonlyArray<ShowEntry> =>
  dedupe(
    ({ id }) => id,
    items.flatMap((item) => item.type === 'show' ? [item.entry] : []),
  );

// The served progress already holds every Built-in's show that gets a row, so none is added.
function toBuiltInStatus(
  status: NeverEmptyStatus<{ shows: ReadonlyMap<number, unknown> }>,
): NeverEmptyStatus<ListShows> {
  if (status.kind !== 'ready') return status;

  return {
    kind: 'ready',
    data: { ids: new Set(status.data.shows.keys()), addable: [] },
  };
}

function toListStatus(
  [shows, hiding]: [
    NeverEmptyStatus<ReadonlyArray<ShowEntry>>,
    NeverEmptyStatus<ReadonlySet<number>>,
  ],
): NeverEmptyStatus<ListShows> {
  const failed = toFailedStatus([shows, hiding]);
  if (failed) return failed;
  if (shows.kind !== 'ready' || hiding.kind !== 'ready') return LOADING_STATUS;

  return {
    kind: 'ready',
    data: {
      ids: new Set(shows.data.map(({ id }) => id)),
      // The served progress also lacks a show with every season hidden, which must stay off.
      addable: shows.data.filter(({ id, episode }) =>
        episode.count > 0 && !hiding.data.has(id)
      ),
    },
  };
}

export function useListShows(
  list: ProgressListFilter,
): Observable<NeverEmptyStatus<ListShows>> {
  if (list === 'watchlist') {
    return useUser().watchlistStatus.pipe(map(toBuiltInStatus));
  }
  if (list === 'favorites') {
    return useUser().favoritesStatus.pipe(map(toBuiltInStatus));
  }

  return combineLatest([
    useSnapshotStatus(
      // An official List's own page reads the same entry at this sort.
      listItemsQuery({
        list,
        type: 'shows',
        sortBy: 'rank',
        sortHow: 'asc',
        page: FIRST_PAGE,
      }),
      { select: toShows },
    ),
    useHiddenSeasonShowIds(),
  ]).pipe(map(toListStatus));
}
