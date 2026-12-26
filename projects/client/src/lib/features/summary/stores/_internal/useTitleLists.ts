import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { toFailedStatus } from '$lib/features/query/toFailedStatus.ts';
import { toSectionStatus } from '$lib/features/query/toSectionStatus.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import type { ListsByType } from '$lib/features/summary/_internal/ListsByType.ts';
import type { ListsType } from '$lib/requests/models/ListsType.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import type { Paginatable } from '$lib/requests/models/Paginatable.ts';
import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import type { ApiListsType } from '$lib/requests/models/TitleListsType.ts';
import { toPaginatedMeta } from '$lib/requests/models/toPaginatedMeta.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import type { QueryObserverResult } from '@tanstack/query-core';
import { combineLatest, type Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { titleListsQuery } from '$lib/features/summary/titleListsQuery.ts';
import { TITLE_LISTS_PAGE_SIZE } from './TITLE_LISTS_PAGE_SIZE.ts';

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

// Read as the All page reads its first page, so that page finds it cached.
const ALL_LISTS_READ = { type: 'all', limit: TITLE_LISTS_PAGE_SIZE } as const;

export function useTitleLists(address$: Observable<TitleAddress>): {
  listsStatus: Observable<SectionStatus<ListsByType>>;
  // How many lists of any type hold the title, unknown until read.
  listsCount: Observable<number | undefined>;
} {
  const listsOfType = (read: { type: ApiListsType; limit?: number }) =>
    useQuery(
      address$.pipe(map((address) => titleListsQuery({ address, ...read }))),
    );

  const typesStatus = combineLatest([
    listsOfType({ type: 'official' }),
    listsOfType({ type: 'personal' }),
  ]).pipe(map(toListsStatus));
  const listsCount = listsOfType(ALL_LISTS_READ).pipe(
    map(({ data }) => toPaginatedMeta(data?.page)?.itemCount),
  );

  return {
    // No list of any type is no list of these two, whatever their own reads say.
    listsStatus: combineLatest([typesStatus, listsCount]).pipe(
      map(([status, count]) => count === 0 ? { kind: 'empty' } : status),
    ),
    listsCount,
  };
}
