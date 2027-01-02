import type { NeverEmptyStatus } from '$lib/components/feedback/SectionStatus.ts';
import { useSnapshotStatus } from '$lib/features/query/useSnapshot.ts';
import { hiddenSeasonsQuery } from '$lib/requests/queries/users/hiddenSeasonsQuery.ts';
import type { Observable } from 'rxjs';

// The shows the viewer hides at least one season of.
export function useHiddenSeasonShowIds(): Observable<
  NeverEmptyStatus<ReadonlySet<number>>
> {
  return useSnapshotStatus(hiddenSeasonsQuery(), {
    select: (entries) => new Set(entries.map(({ showId }) => showId)),
  });
}
