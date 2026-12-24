import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { toFailedStatus } from '$lib/features/query/toFailedStatus.ts';
import { toSectionStatus } from '$lib/features/query/toSectionStatus.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import type { ListsByType } from '$lib/features/summary/_internal/ListsByType.ts';
import type { ListsType } from '$lib/requests/models/ListsType.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import type { Paginatable } from '$lib/requests/models/Paginatable.ts';
import { toPaginatedMeta } from '$lib/requests/models/toPaginatedMeta.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import type { QueryObserverResult } from '@tanstack/query-core';
import { combineLatest, type Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import type { ToListsQuery } from './ToListsQuery.ts';

type ListsPage = Paginatable<MediaListSummary>;

type ListsResult = QueryObserverResult<ListsPage>;

type TypeLists = ListsByType[ListsType];

const NO_LISTS: TypeLists = { lists: [], count: undefined };

const toTypeLists = ({ entries, page }: ListsPage): TypeLists => ({
  lists: entries,
  count: toPaginatedMeta(page)?.itemCount,
});

const readTypeLists = (result: ListsResult) =>
  toSectionStatus({ result, select: toTypeLists });

const listsOf = (status: SectionStatus<TypeLists>) =>
  status.kind === 'ready' ? status.data : NO_LISTS;

function toListsStatus(
  [official, personal]: readonly [ListsResult, ListsResult],
): SectionStatus<ListsByType> {
  const officialRead = readTypeLists(official);
  const personalRead = readTypeLists(personal);
  const reads = [officialRead, personalRead];

  if (reads.some(({ kind }) => kind === 'loading')) return LOADING_STATUS;

  const failed = toFailedStatus(reads);
  if (failed) return failed;

  const data = {
    official: listsOf(officialRead),
    personal: listsOf(personalRead),
  };

  return isEmpty(data.official.lists) && isEmpty(data.personal.lists)
    ? { kind: 'empty' }
    : { kind: 'ready', data };
}

export function useListsStatus(
  toQuery: ToListsQuery,
): Observable<SectionStatus<ListsByType>> {
  return combineLatest([
    useQuery(toQuery({ type: 'official' })),
    useQuery(toQuery({ type: 'personal' })),
  ]).pipe(map(toListsStatus));
}
