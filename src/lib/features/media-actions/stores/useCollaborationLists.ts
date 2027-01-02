import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import { toSectionStatus } from '#lib/features/query/toSectionStatus.ts';
import { useQuery } from '#lib/features/query/useQuery.ts';
import type { MediaListSummary } from '#lib/requests/models/MediaListSummary.ts';
import { collaborationListsQuery } from '#lib/requests/queries/users/collaborationListsQuery.ts';
import { isEmpty } from '#lib/utils/array/isEmpty.ts';
import { map, type Observable } from 'rxjs';

type Lists = ReadonlyArray<MediaListSummary>;

export type CollaborationLists = {
  status: Observable<SectionStatus<Lists>>;
};

export function useCollaborationLists(): CollaborationLists {
  return {
    status: useQuery(collaborationListsQuery()).pipe(
      map((result) => toSectionStatus({ result, isEmpty })),
    ),
  };
}
