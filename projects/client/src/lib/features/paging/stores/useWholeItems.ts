import type { NeverEmptyStatus } from '$lib/components/feedback/SectionStatus.ts';
import {
  type UserDropped,
  useUser,
} from '$lib/features/auth/stores/useUser.ts';
import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import {
  type EyeJudge,
  useEyeJudge,
} from '$lib/features/filters/stores/useEyeJudge.ts';
import { toWatchedCards } from '$lib/features/filters/toWatchedCards.ts';
import { withHeldHide } from '$lib/features/filters/withHeldHide.ts';
import type {
  CardedEntry,
  PagedCard,
  PagedReading,
  PageQuery,
  UsePagedItemsParams,
} from '$lib/features/paging/stores/usePagedItems.ts';
import { toClientPage } from '$lib/features/paging/toClientPage.ts';
import { toFirstCover } from '$lib/features/paging/toFirstCover.ts';
import { withPageClamp } from '$lib/features/paging/withPageClamp.ts';
import { useSnapshotStatus } from '$lib/features/query/useSnapshot.ts';
import type { LimitParams } from '$lib/requests/models/LimitParams.ts';
import { MAX_PAGE_LIMIT } from '$lib/requests/MAX_PAGE_LIMIT.ts';
import { dedupe } from '$lib/utils/array/dedupe.ts';
import { FIRST_PAGE } from '$lib/utils/FIRST_PAGE.ts';
import { combineLatest, map, type Observable } from 'rxjs';

type KeyedEntry = Readonly<{ key: string }>;

export type UseWholeItemsParams<E extends KeyedEntry, P, C extends PagedCard> =
  & Omit<UsePagedItemsParams<E, P, C>, 'query' | 'countRead' | 'states'>
  & {
    // Read at a limit of its own, over any in `params`.
    query: PageQuery<P & LimitParams, E>;
    states: Observable<EyeStates>;
    // The hidden states that came with the page's own values.
    hidden: EyeStates;
  };

type ToReadingParams<E extends KeyedEntry, C extends PagedCard> =
  & Pick<
    UseWholeItemsParams<E, unknown, C>,
    'page' | 'pageSize' | 'toCover'
  >
  & {
    whole: NeverEmptyStatus<ReadonlyArray<CardedEntry<E, C>>>;
    judge: NeverEmptyStatus<EyeJudge<CardedEntry<E, C>>>;
    dropped: UserDropped | undefined;
  };

function toReading<E extends KeyedEntry, C extends PagedCard>(
  { whole, judge, dropped, page, pageSize, toCover }: ToReadingParams<E, C>,
): PagedReading<E, C> {
  const { status, isEmptiedByHide } = toWatchedCards({
    status: whole,
    judge,
    dropped,
  });
  const entries = whole.kind === 'ready'
    ? whole.data.map(({ entry }) => entry)
    : undefined;

  return {
    ...toClientPage({
      status,
      page,
      pageSize,
      toRow: (row) => row,
      toCover: ({ entry }) => toCover(entry),
    }),
    isEmptiedByHide,
    itemCount: entries?.length,
    cover: toFirstCover(entries, toCover),
    entries,
  };
}

// Reads every page of a list, so a Hide leaves full pages of its view: `status` and `pages`
// tell of the view, `itemCount`, `entries` and `cover` of the whole list.
export function useWholeItems<E extends KeyedEntry, P, C extends PagedCard>(
  {
    query,
    params,
    page,
    pageSize,
    toCard,
    toCover,
    states,
    hidden,
    replacePage,
  }: UseWholeItemsParams<E, P, C>,
): Observable<PagedReading<E, C>> {
  // A cache entry of its own: on a page's, a write would wait for this read after it is gone.
  const read = query({ ...params, limit: MAX_PAGE_LIMIT, page: FIRST_PAGE });
  const whole = useSnapshotStatus(read, {
    // An item can move between two page reads and land on both.
    select: (entries) =>
      dedupe(({ key }) => key, entries)
        .map((entry): CardedEntry<E, C> => ({ entry, card: toCard(entry) })),
  });

  const reading = combineLatest([
    whole,
    useEyeJudge<CardedEntry<E, C>>(withHeldHide({ states, hidden })),
    useUser().dropped,
  ]).pipe(
    map(([$whole, { judge }, $dropped]) =>
      toReading({
        whole: $whole,
        judge,
        dropped: $dropped,
        page,
        pageSize,
        toCover,
      })
    ),
  );

  return withPageClamp({ reading, replacePage });
}
