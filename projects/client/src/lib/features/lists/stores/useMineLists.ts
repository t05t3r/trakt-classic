import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { NeverEmptyStatus } from '$lib/components/feedback/SectionStatus.ts';
import { toFailedStatus } from '$lib/features/query/toFailedStatus.ts';
import { useSnapshotStatus } from '$lib/features/query/useSnapshot.ts';
import type { TargetId } from '$lib/requests/models/TargetId.ts';
import { ownListItemIdsQuery } from '$lib/requests/queries/lists/ownListItemIdsQuery.ts';
import { combineLatest, map, type Observable, of } from 'rxjs';

type MineListsParams = {
  ids: ReadonlyArray<number>;
  target: TargetId;
};

type HeldIds = ReadonlySet<number>;

function toHeldStatus(
  { ids, holds }: {
    ids: ReadonlyArray<number>;
    holds: ReadonlyArray<NeverEmptyStatus<boolean>>;
  },
): NeverEmptyStatus<HeldIds> {
  if (holds.some(({ kind }) => kind === 'loading')) return LOADING_STATUS;

  const failed = toFailedStatus(holds);
  if (failed) return failed;

  const held = ids.filter((_, index) => {
    const hold = holds.at(index);
    return hold?.kind === 'ready' && hold.data;
  });

  return { kind: 'ready', data: new Set(held) };
}

export function useMineLists(
  { ids, target }: MineListsParams,
): Observable<NeverEmptyStatus<HeldIds>> {
  // combineLatest over no Lists would complete without a status.
  if (ids.length === 0) return of({ kind: 'ready', data: new Set<number>() });

  const holds = ids.map((id) =>
    useSnapshotStatus(
      ownListItemIdsQuery(id),
      {
        select: (items) =>
          items.some(({ type, id }) =>
            type === target.type && id === target.id
          ),
      },
    )
  );

  return combineLatest(holds).pipe(
    map((statuses) => toHeldStatus({ ids, holds: statuses })),
  );
}
