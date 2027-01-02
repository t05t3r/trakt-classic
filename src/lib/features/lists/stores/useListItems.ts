import type { EyeStates } from '#lib/features/filters/EYE_STATES.ts';
import type { ListEntry } from '#lib/features/lists/ListEntry.ts';
import { LIST_TYPES, type ListDisplayType } from '#lib/features/lists/LIST_TYPES.ts';
import { useListEntries } from '#lib/features/lists/stores/_internal/useListEntries.ts';
import type { ListParams } from '#lib/features/lists/stores/useListParams.ts';
import { useWatchedCount } from '#lib/features/lists/stores/useWatchedCount.ts';
import type { WatchedCount } from '#lib/models/WatchedCount.ts';
import { toItemRuntime } from '#lib/features/lists/toItemRuntime.ts';
import { toListTypeSegment } from '#lib/features/lists/toListTypeSegment.ts';
import { matchesItemTerm } from '#lib/features/media-card/matchesItemTerm.ts';
import { toFavoriteCard } from '#lib/features/media-card/toFavoriteCard.ts';
import { toFavoritedInput } from '#lib/features/media-card/toFavoritedInput.ts';
import { type ListItemCard, toListItemCard } from '#lib/features/media-card/toListItemCard.ts';
import { toListItemCover } from '#lib/features/media-card/toListItemCover.ts';
import { isNarrowed } from '#lib/features/paging/isNarrowed.ts';
import {
  type FilteredItems,
  useFilteredItems,
  type UseFilteredItemsParams,
} from '#lib/features/paging/stores/useFilteredItems.ts';
import type {
  PagedReading,
  PagedRow,
  UsePagedItemsParams,
} from '#lib/features/paging/stores/usePagedItems.ts';
import { useWholeItems } from '#lib/features/paging/stores/useWholeItems.ts';
import { toSectionStatus } from '#lib/features/query/toSectionStatus.ts';
import { useInfiniteQuery } from '#lib/features/query/useQuery.ts';
import { useSnapshotStatus } from '#lib/features/query/useSnapshot.ts';
import type { SortParam } from '#lib/features/view-params/stores/useSortParam.ts';
import type { ListItem } from '#lib/requests/models/ListItem.ts';
import type { ListRef } from '#lib/requests/models/ListRef.ts';
import type { MediaListSummary } from '#lib/requests/models/MediaListSummary.ts';
import { toPaginatedMeta } from '#lib/requests/models/toPaginatedMeta.ts';
import { mediaFavoritesQuery } from '#lib/requests/queries/media/mediaFavoritesQuery.ts';
import { listGenreCountQuery } from '#lib/requests/queries/lists/listGenreCountQuery.ts';
import { listItemsQuery } from '#lib/requests/queries/lists/listItemsQuery.ts';
import { watchlistQuery } from '#lib/requests/queries/users/watchlistQuery.ts';
import { FIRST_PAGE } from '#lib/utils/FIRST_PAGE.ts';
import { LIST_PAGE_SIZE } from '#lib/utils/LIST_PAGE_SIZE.ts';
import { sum } from '#lib/utils/number/sum.ts';
import { combineLatest, distinctUntilChanged, map, type Observable, of, shareReplay } from 'rxjs';

export type ListItemsValues<T extends ListDisplayType> = Readonly<{
  sort: SortParam<string>;
  type: T | null;
  genre: string | null;
  hidden: EyeStates;
  term: string;
  page: number;
}>;

export type ListItemsRow = PagedRow<ListEntry, ListItemCard>;

type ListItemsReading = Omit<PagedReading<ListEntry, ListItemCard>, 'entries' | 'meta'> &
  Readonly<{
    // The runtime of a page's items, the hidden ones included, or of all a whole read's view shows.
    minutes: number | undefined;
    // The whole list's runtime: the API's total with no filter, or what a term or a Hide leaves.
    // Undefined while it may still land; null for none, as under a type or a genre alone.
    listMinutes: number | null | undefined;
    // By type, genre or term; the eye's hide is `isEmptiedByHide`'s to tell.
    isFiltered: boolean;
  }>;

export type ListItems = {
  reading: Observable<ListItemsReading>;
  // Built once per count, so its caller keys it on the count.
  watched: (count: number) => Observable<WatchedCount | null | undefined>;
};

type UseListItemsParams = {
  list: 'watchlist' | 'favorites' | ListRef;
  params: Pick<ListParams<ListDisplayType>, 'states' | 'replacePage'>;
  values: ListItemsValues<ListDisplayType>;
  // The List's own total, as its summary carries it through each refetch; page 1's when omitted.
  totalRuntime?: Observable<MediaListSummary['totalRuntime']>;
};

type Arm = {
  reading: Observable<PagedReading<ListEntry, ListItemCard>>;
  // The API's total, which page 1 alone carries. Undefined while page 1 may still land; null
  // once it failed or landed without one.
  totalRuntime: Observable<number | null | undefined>;
  watched: ListItems['watched'];
};

type ArmParams<E extends ListEntry, P> = Pick<
  UsePagedItemsParams<E, P, ListItemCard>,
  'query' | 'params' | 'toCard'
> & { items: FilteredItems<E, ListItemCard> };

function useArm<E extends ListEntry, P>({
  query,
  params,
  toCard,
  items: { reading, whole },
}: ArmParams<E, P>): Arm {
  return {
    reading,
    // Nothing subscribes to it while a filter is on, so it sends no request then.
    totalRuntime: useInfiniteQuery(query({ ...params, page: FIRST_PAGE })).pipe(
      map(
        ({ data, isPending }) =>
          toPaginatedMeta(data?.pages.at(0)?.page)?.listTotalRuntime ??
          (isPending ? undefined : null),
      ),
    ),
    watched: (count) =>
      useWatchedCount({
        entries: whole ?? useListEntries({ query, params, count }),
        count,
        toTarget: (entry) => toCard(entry).target,
      }),
  };
}

type Paging = UseListItemsParams['params'];

// The list's params carry a page stream too, so only these two reach the store.
function toView(
  { page, term, hidden }: ListItemsValues<ListDisplayType>,
  { states, replacePage }: Paging,
) {
  return {
    page,
    pageSize: LIST_PAGE_SIZE,
    term,
    states,
    hidden,
    replacePage,
  };
}

function useItemsRead<E extends ListItem, P>(
  read: UseFilteredItemsParams<E, P, ListItemCard>,
): Arm {
  return useArm({ ...read, items: useFilteredItems(read) });
}

// The grid and the watched count share these, so they share page 1.
function toReadParams<T extends ListDisplayType>(values: ListItemsValues<T>) {
  return {
    sortBy: values.sort.by,
    sortHow: values.sort.how,
    type: toListTypeSegment(values.type),
    filter: values.genre === null ? undefined : { genres: values.genre },
  };
}

type ItemsArmParams = {
  values: ListItemsValues<ListDisplayType>;
  paging: Paging;
  // The watchlist when omitted.
  list?: ListRef;
};

function useItemsArm({ values, paging, list }: ItemsArmParams): Arm {
  const params = toReadParams(values);
  const { type, filter } = params;
  const read = {
    ...toView(values, paging),
    // A count read nothing subscribes to sends no request.
    countRead:
      filter === undefined
        ? undefined
        : useSnapshotStatus(listGenreCountQuery({ list, type, filter }), {
            select: (entries) => entries.length,
            isEmpty: (count) => count === 0,
          }),
    matches: matchesItemTerm,
    toCard: toListItemCard,
    toCover: toListItemCover,
  };

  // A read ties a query to its params, so each query takes a call of its own.
  if (list === undefined) {
    return useItemsRead({ ...read, query: watchlistQuery, params });
  }

  return useItemsRead({
    ...read,
    query: listItemsQuery,
    params: { list, ...params },
  });
}

// Shared with the Built-in row's fan, so its read keys the page's cache entry.
export function toFavoritesReadParams(values: ListItemsValues<ListDisplayType>) {
  const { favorites } = LIST_TYPES;
  const type = favorites.find((each) => each === values.type) ?? null;

  return { slug: 'me', ...toReadParams({ ...values, type }) };
}

function useFavoritesArm(values: ListItemsValues<ListDisplayType>, paging: Paging): Arm {
  const read = {
    query: mediaFavoritesQuery,
    params: toFavoritesReadParams(values),
    toCard: toFavoriteCard,
  };
  // Page 1 holds every favourite. A Snapshot of its entry, which other views read too, would
  // hold a write's wait after this page is left.
  const favorites = useInfiniteQuery(read.query({ ...read.params, page: FIRST_PAGE })).pipe(
    map((result) =>
      toSectionStatus({
        result,
        select: ({ pages }) => pages.at(0)?.entries ?? [],
      }),
    ),
  );

  return useArm({
    ...read,
    items: useWholeItems({
      ...toView(values, paging),
      items: favorites,
      matches: (entry, term) => matchesItemTerm(toFavoritedInput(entry), term),
      toCard: read.toCard,
      toCover: ({ item }) => item.cover.url.full,
    }),
  });
}

function useListArm({ list, params, values }: UseListItemsParams): Arm {
  if (typeof list === 'object') {
    return useItemsArm({ values, paging: params, list });
  }

  switch (list) {
    case 'watchlist':
      return useItemsArm({ values, paging: params });
    case 'favorites':
      return useFavoritesArm(values, params);
  }
}

type ReadingParams = Readonly<{
  paged: PagedReading<ListEntry, ListItemCard>;
  isFiltered: boolean;
  isSummed: boolean;
  total: number | null | undefined;
}>;

function toReading({ paged, isFiltered, isSummed, total }: ReadingParams): ListItemsReading {
  const { entries, meta: _, ...reading } = paged;
  const minutes = entries && sum(entries.map(toItemRuntime));

  return {
    ...reading,
    minutes,
    listMinutes: isSummed ? minutes : total,
    isFiltered,
  };
}

export function useListItems({
  list,
  params,
  values,
  totalRuntime,
}: UseListItemsParams): ListItems {
  const arm = useListArm({ list, params, values });
  const isFiltered = values.type !== null || values.genre !== null || values.term !== '';
  const isSummed = isNarrowed(values);
  // The API's total is of the whole list, so any filter rules it out.
  const total: Arm['totalRuntime'] =
    isFiltered || isSummed
      ? of(null)
      : // Not known yet reads as none, so a List's summary never holds its stats back.
        (totalRuntime?.pipe(map((minutes) => minutes ?? null)) ?? arm.totalRuntime);

  return {
    reading: combineLatest([
      arm.reading,
      // An unchanged total would read the List again for nothing.
      total.pipe(distinctUntilChanged()),
    ]).pipe(
      map(([paged, $total]) => toReading({ paged, isFiltered, isSummed, total: $total })),
      shareReplay({ bufferSize: 1, refCount: true }),
    ),
    watched: arm.watched,
  };
}
