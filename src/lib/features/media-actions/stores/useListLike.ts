import { currentUserLikedListsQuery } from '#lib/features/auth/queries/currentUserLikedListsQuery.ts';
import { InvalidateAction } from '#lib/requests/models/InvalidateAction.ts';
import { likeListRequest } from '#lib/requests/queries/lists/likeListRequest.ts';
import { unlikeListRequest } from '#lib/requests/queries/lists/unlikeListRequest.ts';
import { firstValueFrom, type Observable } from 'rxjs';
import type { WriteTask } from '../_internal/createWriteQueue.ts';
import { listLikeCounts } from '../_internal/listLikeCounts.ts';
import { useOwnMark } from '../_internal/useOwnMark.ts';

export type ListLikeStoreProps = {
  id: number;
  likeCount: Observable<number>;
};

export function useListLike({ id, likeCount }: ListLikeStoreProps) {
  const {
    value: isLiked,
    isUpdating,
    isReadFailed,
    press,
  } = useOwnMark({
    key: { action: 'like', targetKey: `${id}` },
    query: currentUserLikedListsQuery(),
    invalidation: InvalidateAction.List.Like,
    select: (lists) => lists.some((list) => list.id === id),
    fromOverride: (value) => value === true,
  });

  const pressLike = ({ value, by, task }: { value: boolean; by: 1 | -1; task: WriteTask }) =>
    press(async () => {
      const read = await firstValueFrom(likeCount);
      return {
        value,
        task,
        step: () => listLikeCounts.step([{ key: id, read, by }]),
      };
    });

  const like = () =>
    pressLike({
      value: true,
      by: 1,
      task: (params) => likeListRequest({ listId: id, ...params }),
    });

  const unlike = () =>
    pressLike({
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
