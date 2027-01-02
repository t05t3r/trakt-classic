import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import { currentUserLikedListsQuery } from '#lib/features/auth/queries/currentUserLikedListsQuery.ts';
import { useSnapshotStatus } from '#lib/features/query/useSnapshot.ts';
import type { ListsType } from '#lib/requests/models/ListsType.ts';
import type { MediaListSummary } from '#lib/requests/models/MediaListSummary.ts';
import { dedupe } from '#lib/utils/array/dedupe.ts';
import { isEmpty } from '#lib/utils/array/isEmpty.ts';
import type { Observable } from 'rxjs';

type Lists = ReadonlyArray<MediaListSummary>;

export type LikedLists = {
  status: Observable<SectionStatus<Lists>>;
};

export function useLikedLists(type: ListsType): LikedLists {
  return {
    status: useSnapshotStatus(currentUserLikedListsQuery(), {
      // Pages read apart can overlap, so one list may arrive twice.
      select: (lists: Lists) =>
        dedupe(
          ({ id }) => id,
          lists.filter((list) => list.type === type),
        ),
      isEmpty,
    }),
  };
}
