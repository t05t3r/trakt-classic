import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import type { ListEntry } from '$lib/features/lists/ListEntry.ts';
import {
  LIST_TYPES,
  type ListDisplayType,
} from '$lib/features/lists/LIST_TYPES.ts';
import type { ListParams } from '$lib/features/lists/stores/useListParams.ts';
import { useWatchedCount } from '$lib/features/lists/stores/useWatchedCount.ts';
import type { WatchedCount } from '$lib/models/WatchedCount.ts';
import { toItemRuntime } from '$lib/features/lists/toItemRuntime.ts';
import { toListTypeSegment } from '$lib/features/lists/toListTypeSegment.ts';
import { toFavoriteCard } from '$lib/features/media-card/toFavoriteCard.ts';
import {
  type ListItemCard,
  toListItemCard,
} from '$lib/features/media-card/toListItemCard.ts';
import { toListItemCover } from '$lib/features/media-card/toListItemCover.ts';
import {
  type PagedReading,
  type PagedRow,
  usePagedItems,
  type UsePagedItemsParams,
} from '$lib/features/paging/stores/usePagedItems.ts';
import { useWholeItems } from '$lib/features/paging/stores/useWholeItems.ts';
import { useInfiniteQuery } from '$lib/features/query/useQuery.ts';
import { useSnapshotStatus } from '$lib/features/query/useSnapshot.ts';
import type { SortParam } from '$lib/features/view-params/stores/useSortParam.ts';
import type { ListRef } from '$lib/requests/models/ListRef.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { toPaginatedMeta } from '$lib/requests/models/toPaginatedMeta.ts';
import { mediaFavoritesQuery } from '$lib/requests/queries/media/mediaFavoritesQuery.ts';
import { listGenreCountQuery } from '$lib/requests/queries/lists/listGenreCountQuery.ts';
import { listItemsQuery } from '$lib/requests/queries/lists/listItemsQuery.ts';
import { watchlistQuery } from '$lib/requests/queries/users/watchlistQuery.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { FIRST_PAGE } from '$lib/utils/FIRST_PAGE.ts';
import { LIST_PAGE_SIZE } from '$lib/utils/LIST_PAGE_SIZE.ts';
import { sum } from '$lib/utils/number/sum.ts';
import {
  combineLatest,
  distinctUntilChanged,
  map,
  type Observable,
  of,
  shareReplay,
} from 'rxjs';

export type ListItemsValues<T extends ListDisplayType> = Readonly<{
  sort: SortParam<string>;
  type: T | null;
  genre: string | null;
  hidden: EyeStates;
  page: number;
}>;

export type ListItemsRow = PagedRow<ListEntry, ListItemCard>;

type ListItemsReading =
  & Omit<PagedReading<ListEntry, ListItemCard>, 'entries' | 'meta'>
  & Readonly<{
    // The runtime of the items read, a page or under a Hide the whole list, the hidden ones included.
    minutes: number | undefined;
    // The whole List's runtime: the API's total where no filter applies, or a whole read's sum.
    // Undefined while it may still land; null for none, as when a Hide empties Favorites.
    listMinutes: number | null | undefined;
    // By type or genre; the eye's hide is `isEmptiedByHide`'s to tell.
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
  // The reading's entries are the whole list, not one page of it.
  isWhole: boolean;
  reading: Observable<PagedReading<ListEntry, ListItemCard>>;
  // The API's total, which page 1 alone carries; null for a whole read, which sums its own.
  // Undefined while page 1 may still land; null once it failed or landed without one.
  totalRuntime: Observable<number | null | undefined>;
  watched: ListItems['watched'];
};

type ArmParams<E extends ListEntry, P> =
  & Omit<
    UsePagedItemsParams<E, P, ListItemCard>,
    'pageSize' | 'states' | 'replacePage'
  >
  & {
    // Reads the whole list to page what this Hide leaves; one page is read when omitted.
    hidden?: EyeStates;
  };

type Paging = UseListItemsParams['params'];

// The list's params carry a page stream too, so only these two reach the store.
function useArm<E extends ListEntry, P>(
  { hidden, countRead, ...arm }: ArmParams<E, P>,
  { states, replacePage }: Paging,
): Arm {
  const { query, params, toCard } = arm;
  const read = { ...arm, pageSize: LIST_PAGE_SIZE, states, replacePage };

  const watched: Arm['watched'] = (count) =>
    useWatchedCount({
      query,
      params,
      count,
      toTarget: (entry) => toCard(entry).target,
    });

  // A whole read counts itself, and a count read nothing subscribes to sends no request.
  if (hidden !== undefined) {
    return {
      isWhole: true,
      reading: useWholeItems({ ...read, hidden }),
      totalRuntime: of(null),
      watched,
    };
  }

  return {
    isWhole: false,
    reading: usePagedItems({ ...read, countRead }),
    totalRuntime: useInfiniteQuery(query({ ...params, page: FIRST_PAGE })).pipe(
      map(({ data, isPending }) =>
        toPaginatedMeta(data?.pages.at(0)?.page)?.listTotalRuntime ??
          (isPending ? undefined : null)
      ),
    ),
    watched,
  };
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
  const hidden = isEmpty(Object.keys(values.hidden))
    ? undefined
    : values.hidden;
  const arm = {
    page: values.page,
    hidden,
    countRead: filter === undefined ? undefined : useSnapshotStatus(
      listGenreCountQuery({ list, type, filter }),
      { select: (entries) => entries.length, isEmpty: (count) => count === 0 },
    ),
    toCard: toListItemCard,
    toCover: toListItemCover,
  };

  // useArm ties a query to its params, so each query takes a call of its own.
  if (list === undefined) {
    return useArm({ ...arm, query: watchlistQuery, params }, paging);
  }

  return useArm(
    { ...arm, query: listItemsQuery, params: { list, ...params } },
    paging,
  );
}

// Shared with the Built-in row's fan, so its read keys the page's cache entry.
export function toFavoritesReadParams(
  values: ListItemsValues<ListDisplayType>,
) {
  const { favorites } = LIST_TYPES;
  const type = favorites.find((each) => each === values.type) ?? null;

  return { slug: 'me', ...toReadParams({ ...values, type }) };
}

function useFavoritesArm(
  values: ListItemsValues<ListDisplayType>,
  paging: Paging,
): Arm {
  return useArm({
    query: mediaFavoritesQuery,
    params: toFavoritesReadParams(values),
    page: values.page,
    countRead: 'length',
    toCard: toFavoriteCard,
    toCover: ({ item }) => item.cover.url.full,
  }, paging);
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

type ReadingParams = Pick<Arm, 'isWhole'> & {
  paged: PagedReading<ListEntry, ListItemCard>;
  isFiltered: boolean;
  total: number | null | undefined;
};

function toReading(
  { paged, isWhole, isFiltered, total }: ReadingParams,
): ListItemsReading {
  const { entries, meta: _, ...reading } = paged;
  const minutes = entries && sum(entries.map(toItemRuntime));
  const pageTotal = reading.isEmptiedByHide ? null : total;

  return {
    ...reading,
    minutes,
    listMinutes: isWhole ? total ?? minutes : pageTotal,
    isFiltered,
  };
}

export function useListItems(
  { list, params, values, totalRuntime }: UseListItemsParams,
): ListItems {
  const arm = useListArm({ list, params, values });
  const isFiltered = values.type !== null || values.genre !== null;
  // A filtered read holds only part of the List, so the List's total is not its runtime.
  const total: Arm['totalRuntime'] = isFiltered
    ? of(null)
    // Not known yet reads as none, so a List's summary never holds its stats back.
    : totalRuntime?.pipe(map((minutes) => minutes ?? null)) ?? arm.totalRuntime;

  return {
    reading: combineLatest([
      arm.reading,
      // An unchanged total would read the List again for nothing.
      total.pipe(distinctUntilChanged()),
    ]).pipe(
      map(([paged, $total]) =>
        toReading({ paged, isWhole: arm.isWhole, isFiltered, total: $total })
      ),
      shareReplay({ bufferSize: 1, refCount: true }),
    ),
    watched: arm.watched,
  };
}
