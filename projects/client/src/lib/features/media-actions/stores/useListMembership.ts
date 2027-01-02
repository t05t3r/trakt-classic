import {
  useSnapshot,
  useSnapshotStatus,
} from '$lib/features/query/useSnapshot.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { PersonalListRef } from '$lib/requests/models/ListRef.ts';
import type { TargetId } from '$lib/requests/models/TargetId.ts';
import type { TargetMediaType } from '$lib/requests/models/TargetMediaType.ts';
import { addToListRequest } from '$lib/requests/queries/users/addToListRequest.ts';
import { removeFromListRequest } from '$lib/requests/queries/users/removeFromListRequest.ts';
import { listItemIdsQuery } from '$lib/requests/queries/lists/listItemIdsQuery.ts';
import { toBulkPayload } from '$lib/requests/sync/toBulkPayload.ts';
import { identity } from 'rxjs';
import { useOptimisticWrite } from '../_internal/useOptimisticWrite.ts';
import { withPendingOverride } from '../_internal/withPendingOverride.ts';
import { toTargetKey } from '../toTargetKey.ts';

export type ListMembershipStoreProps = {
  // Named by its id, as toPersonalListRef does, so every write to it shares one key.
  list: PersonalListRef;
  type: TargetMediaType;
  id: number;
};

const toListedKeys = (items: ReadonlyArray<TargetId>): ReadonlySet<string> =>
  new Set(items.map(({ type, id }) => toTargetKey(type, id)));

export function useListMembership(
  { list, type, id }: ListMembershipStoreProps,
) {
  const key = {
    action: 'list',
    targetKey: toTargetKey(type, id),
    listId: list.slug,
  } as const;
  const request = {
    userId: list.user,
    listId: list.slug,
    body: toBulkPayload(type, [id]),
  };
  const listItemsQuery = listItemIdsQuery({ list });
  const listedKeys$ = useSnapshot(listItemsQuery, {
    select: toListedKeys,
    whileUnsettled: 'hold',
  });
  // The read's own state, whatever write is pending.
  const status = useSnapshotStatus(listItemsQuery, { select: identity });
  const { value: isListed, isUpdating } = withPendingOverride({
    key,
    snapshot: listedKeys$,
    fromSnapshot: (listedKeys) => listedKeys?.has(key.targetKey),
  });
  const write = useOptimisticWrite().bind({
    keys: [key],
    invalidation: [
      InvalidateAction.ListedIn(list.slug),
      InvalidateAction.Listed,
    ],
    keepUntil: [listItemsQuery.queryKey],
  });

  const add = () =>
    write({
      value: true,
      task: (params) => addToListRequest({ ...request, ...params }),
    });

  const remove = () =>
    write({
      value: false,
      task: (params) => removeFromListRequest({ ...request, ...params }),
    });

  return { isListed, status, isUpdating, add, remove };
}
