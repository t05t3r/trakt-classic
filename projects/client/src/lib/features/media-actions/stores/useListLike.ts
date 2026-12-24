import { currentUserLikedListsQuery } from '$lib/features/auth/queries/currentUserLikedListsQuery.ts';
import { useSnapshotStatus } from '$lib/features/query/useSnapshot.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { likeListRequest } from '$lib/requests/queries/lists/likeListRequest.ts';
import { unlikeListRequest } from '$lib/requests/queries/lists/unlikeListRequest.ts';
import {
  distinctUntilChanged,
  firstValueFrom,
  map,
  type Observable,
} from 'rxjs';
import { listLikeCounts } from '../_internal/listLikeCounts.ts';
import type { WriteTask } from '../_internal/createWriteQueue.ts';
import { useOptimisticWrite } from '../_internal/useOptimisticWrite.ts';
import { withPendingOverride } from '../_internal/withPendingOverride.ts';

export type ListLikeStoreProps = {
  id: number;
  likeCount: Observable<number>;
};

export function useListLike({ id, likeCount }: ListLikeStoreProps) {
  const key = { action: 'like', targetKey: `${id}` } as const;
  const likedQuery = currentUserLikedListsQuery();
  const write = useOptimisticWrite().bind({
    keys: [key],
    invalidation: InvalidateAction.List.Like,
    keepUntil: [likedQuery.queryKey],
    supersede: false,
  });
  // A failed read, a failed next page included, leaves the liked state not known.
  const likedRead = useSnapshotStatus(likedQuery, {
    select: (lists) => lists.some((list) => list.id === id),
  });
  const { value: isLiked, isUpdating } = withPendingOverride({
    key,
    snapshot: likedRead,
    fromSnapshot: (status) => status.kind === 'ready' ? status.data : undefined,
  });
  const isReadFailed = likedRead.pipe(
    map((status) => status.kind === 'error'),
    distinctUntilChanged(),
  );

  // Presses run one at a time, so a refused or failed one puts back the step it replaced.
  const press = async (
    { value, by, task }: { value: boolean; by: 1 | -1; task: WriteTask },
  ) => {
    // A failed read is not known either; the press reads it again in place of a write.
    const status = await firstValueFrom(likedRead);
    if (status.kind === 'error') {
      status.retry();
      return false;
    }
    // Not known yet, a press could like a List the viewer already likes.
    if (await firstValueFrom(isLiked) === undefined) return false;

    const read = await firstValueFrom(likeCount);
    const undo = listLikeCounts.step({ id, read, by });
    const landed = await write({ value, task });
    if (!landed) undo();
    return landed;
  };

  const like = () =>
    press({
      value: true,
      by: 1,
      task: (params) => likeListRequest({ listId: id, ...params }),
    });

  const unlike = () =>
    press({
      value: false,
      by: -1,
      task: (params) => unlikeListRequest({ listId: id, ...params }),
    });

  return {
    isLiked,
    isReadFailed,
    likeCount: listLikeCounts.shown$(id, likeCount),
    isUpdating,
    like,
    unlike,
  };
}
