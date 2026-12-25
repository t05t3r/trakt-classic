import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type {
  FailedStatus,
  NeverEmptyStatus,
  SectionStatus,
} from '$lib/components/feedback/SectionStatus.ts';
import {
  type UserDropped,
  useUser,
} from '$lib/features/auth/stores/useUser.ts';
import type { EyedRows } from '$lib/features/filters/applyEye.ts';
import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import {
  type EyeJudge,
  useEyeJudge,
} from '$lib/features/filters/stores/useEyeJudge.ts';
import {
  toWatchedCards,
  type WatchedCard,
} from '$lib/features/filters/toWatchedCards.ts';
import type { MediaCard } from '$lib/features/media-card/toMediaCard.ts';
import type { InfiniteQuery } from '$lib/features/query/models/InfiniteQuery.ts';
import { toFailedStatus } from '$lib/features/query/toFailedStatus.ts';
import { toSectionStatus } from '$lib/features/query/toSectionStatus.ts';
import { useInfiniteQuery } from '$lib/features/query/useQuery.ts';
import type { ImageUrl } from '$lib/requests/models/ImageUrlSchema.ts';
import type { PageMeta } from '$lib/requests/models/Paginatable.ts';
import { toPaginatedMeta } from '$lib/requests/models/toPaginatedMeta.ts';
import { toPageCount } from '$lib/features/paging/_internal/toPageCount.ts';
import { toFirstCover } from '$lib/features/paging/toFirstCover.ts';
import { withPageClamp } from '$lib/features/paging/withPageClamp.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { FIRST_PAGE } from '$lib/utils/FIRST_PAGE.ts';
import { combineLatest, isObservable, map, type Observable, of } from 'rxjs';

export type PageQuery<TParams, TEntry> = (
  params: TParams & { page: number },
) => InfiniteQuery<TEntry>;

export type CountRead =
  // The page's own length, for a list read as one page: page 1 is read, so a later page
  // clamps to 1 as long as the read's limit is no larger than `pageSize`.
  | 'length'
  // A read of its own, for a filter the page headers ignore.
  | Observable<SectionStatus<number>>;

export type PagedCard = Pick<MediaCard, 'target'>;

export type CardedEntry<E, C> = Readonly<{ entry: E; card: C }>;

export type PagedRow<E, C extends PagedCard> = Readonly<
  WatchedCard<CardedEntry<E, C>>
>;

export type PagedReading<E, C extends PagedCard> =
  & EyedRows<PagedRow<E, C>>
  & Readonly<{
    pages: Readonly<{ current: number; total: number | undefined }>;
    itemCount: number | undefined;
    cover: ImageUrl | undefined;
    // The page's entries once it has landed, the hidden ones included.
    entries: ReadonlyArray<E> | undefined;
    meta: PageMeta | undefined;
  }>;

export type UsePagedItemsParams<E, P, C extends PagedCard> = {
  query: PageQuery<P, E>;
  params: P;
  page: number;
  pageSize: number;
  // The page headers when omitted.
  countRead?: CountRead;
  toCard: (entry: E) => C;
  toCover: (entry: E) => ImageUrl;
  // No fade or hide when omitted.
  states?: Observable<EyeStates>;
  replacePage: (page: number) => void;
};

type PageCounts = Readonly<{
  itemCount: number | undefined;
  pageCount: number | undefined;
  // A count read of its own has yet to land.
  isPending: boolean;
  // A count read of its own failed.
  error?: FailedStatus;
}>;

type PageResult<E> = ReturnType<
  typeof useInfiniteQuery<E, Error>
> extends Observable<infer R> ? R : never;

type PageRead<E, C> = Readonly<{
  result: PageResult<E>;
  // The page's entries, each with its card, once the page has landed.
  carded: ReadonlyArray<CardedEntry<E, C>> | undefined;
  entries: ReadonlyArray<E> | undefined;
  meta: PageMeta | undefined;
  counts: PageCounts;
  cover: ImageUrl | undefined;
}>;

const NO_COUNTS: PageCounts = {
  itemCount: undefined,
  pageCount: undefined,
  isPending: false,
};

function countsOfMeta(page: PageMeta | undefined): PageCounts {
  const meta = toPaginatedMeta(page);
  if (meta === undefined) return NO_COUNTS;

  return { itemCount: meta.itemCount, pageCount: meta.total, isPending: false };
}

function countsOfCount(count: number, pageSize: number): PageCounts {
  return {
    itemCount: count,
    pageCount: toPageCount(count, pageSize),
    isPending: false,
  };
}

function countsOfStatus(
  status: SectionStatus<number>,
  pageSize: number,
): PageCounts {
  switch (status.kind) {
    case 'loading':
      return { ...NO_COUNTS, isPending: true };
    case 'error':
      return { ...NO_COUNTS, error: status };
    case 'empty':
      return countsOfCount(0, pageSize);
    case 'ready':
      return countsOfCount(status.data, pageSize);
  }
}

type PageReadParams<E, C extends PagedCard> =
  & Pick<UsePagedItemsParams<E, unknown, C>, 'toCard' | 'toCover'>
  & { result: PageResult<E>; counts: PageCounts };

function toPageRead<E, C extends PagedCard>(
  { result, counts, toCard, toCover }: PageReadParams<E, C>,
): PageRead<E, C> {
  const page = firstPageOf(result);
  const entries = page?.entries;

  return {
    result,
    carded: entries?.map((entry) => ({ entry, card: toCard(entry) })),
    entries,
    meta: page?.page,
    counts,
    cover: toFirstCover(entries, toCover),
  };
}

function firstPageOf<E>(result: PageResult<E>) {
  return result.data?.pages.at(0);
}

type PageCountsParams = {
  countRead: Exclude<CountRead, Observable<unknown>> | undefined;
  pageSize: number;
};

function countsOfPage<E>(
  result: PageResult<E>,
  { countRead, pageSize }: PageCountsParams,
): PageCounts {
  const page = firstPageOf(result);

  if (page === undefined) return NO_COUNTS;
  if (countRead === undefined) return countsOfMeta(page.page);

  return countsOfCount(page.entries.length, pageSize);
}

type WithCountsParams<E> = {
  read: Observable<PageResult<E>>;
  countRead: CountRead | undefined;
  pageSize: number;
};

// A page's own counts come in its emission, so no reading pairs a page with stale counts.
function withCounts<E>(
  { read, countRead, pageSize }: WithCountsParams<E>,
): Observable<[PageResult<E>, PageCounts]> {
  if (isObservable(countRead)) {
    return combineLatest([
      read,
      countRead.pipe(map((status) => countsOfStatus(status, pageSize))),
    ]);
  }

  const counting = { countRead, pageSize };

  return read.pipe(map((result) => [result, countsOfPage(result, counting)]));
}

type ReadingParams<E, C extends PagedCard> = {
  page: PageRead<E, C>;
  current: number;
  judge: NeverEmptyStatus<EyeJudge<CardedEntry<E, C>>>;
  dropped: UserDropped | undefined;
};

function isPastLastPage<E, C extends PagedCard>(
  { carded, counts, current }:
    & Pick<PageRead<E, C>, 'carded' | 'counts'>
    & Pick<ReadingParams<E, C>, 'current'>,
): boolean {
  if (counts.pageCount !== undefined) return current > counts.pageCount;

  // Until the count read lands, a later page that came back empty may lie past the last.
  return counts.isPending && current > FIRST_PAGE &&
    carded !== undefined && isEmpty(carded);
}

function toEyedRows<E, C extends PagedCard>(
  { page: { result, carded, counts }, current, ...eye }: ReadingParams<E, C>,
): EyedRows<PagedRow<E, C>> {
  // Past the last page the clamp's replace is on its way, so its empty answer is no reading.
  if (isPastLastPage({ carded, counts, current })) {
    return { status: LOADING_STATUS, isEmptiedByHide: false };
  }

  const status = toSectionStatus({ result, select: () => carded ?? [] });
  const failed = counts.error && toFailedStatus([counts.error, status]);

  return toWatchedCards({ status: failed ?? status, ...eye });
}

function toReading<E, C extends PagedCard>(
  params: ReadingParams<E, C>,
): PagedReading<E, C> {
  const { page: { entries, meta, counts, cover }, current } = params;

  return {
    ...toEyedRows(params),
    pages: { current, total: counts.pageCount },
    itemCount: counts.itemCount,
    cover,
    entries,
    meta,
  };
}

export function usePagedItems<E, P, C extends PagedCard>(
  {
    query,
    params,
    page,
    pageSize,
    countRead,
    toCard,
    toCover,
    states = of({}),
    replacePage,
  }: UsePagedItemsParams<E, P, C>,
): Observable<PagedReading<E, C>> {
  const readPage = countRead === 'length' ? FIRST_PAGE : page;
  const read = useInfiniteQuery(query({ ...params, page: readPage }));
  const counted = withCounts({ read, countRead, pageSize });
  const pageRead = counted.pipe(
    map(([result, counts]) => toPageRead({ result, counts, toCard, toCover })),
  );

  const reading = combineLatest([
    pageRead,
    useEyeJudge<CardedEntry<E, C>>(states),
    useUser().dropped,
  ]).pipe(
    map(([$page, { judge }, $dropped]) =>
      toReading({ page: $page, current: page, judge, dropped: $dropped })
    ),
  );

  return withPageClamp({ reading, page, replacePage });
}
