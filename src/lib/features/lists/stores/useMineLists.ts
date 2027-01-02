import type { NeverEmptyStatus } from '#lib/components/feedback/SectionStatus.ts';
import { toUnsettledStatus } from '#lib/features/query/toUnsettledStatus.ts';
import { useSnapshotStatus } from '#lib/features/query/useSnapshot.ts';
import type { TargetId } from '#lib/requests/models/TargetId.ts';
import { listItemIdsQuery } from '#lib/requests/queries/lists/listItemIdsQuery.ts';
import { toPersonalListRef } from '#lib/requests/toPersonalListRef.ts';
import { SIGNED_IN_ALIAS } from '#lib/utils/url/SIGNED_IN_ALIAS.ts';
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
  const unsettled = toUnsettledStatus(holds);
  if (unsettled) return unsettled;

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
      listItemIdsQuery({ list: toPersonalListRef(SIGNED_IN_ALIAS, id) }),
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
