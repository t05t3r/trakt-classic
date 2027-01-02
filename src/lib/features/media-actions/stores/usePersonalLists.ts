import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { useSnapshotStatus } from '$lib/features/query/useSnapshot.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { personalListsQuery } from '$lib/requests/queries/users/personalListsQuery.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { identity, type Observable } from 'rxjs';

type Lists = ReadonlyArray<MediaListSummary>;

export type PersonalLists = {
  status: Observable<SectionStatus<Lists>>;
};

export function usePersonalLists(): PersonalLists {
  const query = personalListsQuery({
    slug: 'me',
    limit: 100,
    sortBy: 'rank',
    sortHow: 'asc',
  });

  return {
    status: useSnapshotStatus(query, {
      select: identity,
      isEmpty,
    }),
  };
}
