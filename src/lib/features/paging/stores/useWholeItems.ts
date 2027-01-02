import type {
  NeverEmptyStatus,
  SectionStatus,
} from '#lib/components/feedback/SectionStatus.ts';
import {
  type UserDropped,
  useUser,
} from '#lib/features/auth/stores/useUser.ts';
import type { EyeStates } from '#lib/features/filters/EYE_STATES.ts';
import { isHideOn } from '#lib/features/filters/isHideOn.ts';
import {
  type EyeJudge,
  useEyeJudge,
} from '#lib/features/filters/stores/useEyeJudge.ts';
import { toWatchedCards } from '#lib/features/filters/toWatchedCards.ts';
import { withHeldHide } from '#lib/features/filters/withHeldHide.ts';
import type {
  CardedEntry,
  PagedCard,
  PagedReading,
  UsePagedItemsParams,
} from '#lib/features/paging/stores/usePagedItems.ts';
import { toPageCount } from '#lib/features/paging/_internal/toPageCount.ts';
import { toPageStatus } from '#lib/features/paging/_internal/toPageStatus.ts';
import { toFirstCover } from '#lib/features/paging/toFirstCover.ts';
import { withPageClamp } from '#lib/features/paging/withPageClamp.ts';
import { toKnownFigure } from '#lib/features/query/toKnownFigure.ts';
import { dedupe } from '#lib/utils/array/dedupe.ts';
import {
  combineLatest,
  distinctUntilChanged,
  map,
  type Observable,
  shareReplay,
} from 'rxjs';

export type KeyedEntry = Readonly<{ key: string }>;

type ListStatus<E> = SectionStatus<ReadonlyArray<E>>;

export type WholeItems<E, C extends PagedCard> = {
  reading: Observable<PagedReading<E, C>>;
  // The entries the view shows over every page, undefined until known. Read before the clamp,
  // so a reader of it alone replaces no page.
  whole: Observable<ReadonlyArray<E> | undefined>;
};

export type UseWholeItemsParams<E extends KeyedEntry, C extends PagedCard> =
  & Pick<
    UsePagedItemsParams<E, unknown, C>,
    'page' | 'pageSize' | 'toCard' | 'toCover' | 'replacePage'
  >
  & {
    // Every entry of the list, whichever page the view is on.
    items: Observable<ListStatus<E>>;
    matches: (entry: E, term: string) => boolean;
    // Empty for none.
    term: string;
    states: Observable<EyeStates>;
    // The hidden states that came with the page's own values.
    hidden: EyeStates;
  };

type ToMatchedParams<E extends KeyedEntry, C extends PagedCard> =
  & Pick<UseWholeItemsParams<E, C>, 'matches' | 'term' | 'toCard'>
  & { list: ListStatus<E> };

function toMatched<E extends KeyedEntry, C extends PagedCard>(
  { list, matches, term, toCard }: ToMatchedParams<E, C>,
): ListStatus<CardedEntry<E, C>> {
  if (list.kind !== 'ready') return list;

  return {
    kind: 'ready',
    // An item can move between two page reads and land on both.
    data: dedupe(({ key }) => key, list.data)
      .filter((entry) => matches(entry, term))
      .map((entry) => ({ entry, card: toCard(entry) })),
  };
}

// Undefined until the list is known, and once its read failed.
function entriesOf<E>(
  status: ListStatus<Readonly<{ entry: E }>>,
): ReadonlyArray<E> | undefined {
  return toKnownFigure(
    status,
    (rows) => rows.map(({ entry }) => entry),
  ) ?? undefined;
}

// The items the term matches, before the eye.
type Matched<E, C extends PagedCard> =
  & Pick<PagedReading<E, C>, 'entries' | 'cover'>
  & Readonly<{ status: ListStatus<CardedEntry<E, C>> }>;

type ToReadingParams<E extends KeyedEntry, C extends PagedCard> =
  & Pick<UseWholeItemsParams<E, C>, 'page' | 'pageSize'>
  & {
    matched: Matched<E, C>;
    isHiding: boolean;
    judge: NeverEmptyStatus<EyeJudge<CardedEntry<E, C>>>;
    dropped: UserDropped | undefined;
  };

function toReading<E extends KeyedEntry, C extends PagedCard>(
  { matched, isHiding, judge, dropped, page, pageSize }: ToReadingParams<E, C>,
): PagedReading<E, C> {
  const { status, isEmptiedByHide } = toWatchedCards({
    status: matched.status,
    judge,
    dropped,
  });
  // A Fade changes no figure, so only a Hide's figures wait for the eye's stores.
  const entries = isHiding ? entriesOf(status) : matched.entries;

  return {
    status: toPageStatus({ status, page, pageSize }),
    isEmptiedByHide,
    pages: {
      current: page,
      total: entries && toPageCount(entries.length, pageSize),
    },
    itemCount: entries?.length,
    cover: matched.cover,
    entries,
    meta: undefined,
  };
}

// Pages a loaded list by what a term and a Hide leave of it: `itemCount` and `entries` tell of
// the view over every page, `cover` of the first match, hidden or not.
export function useWholeItems<E extends KeyedEntry, C extends PagedCard>(
  {
    items,
    matches,
    term,
    page,
    pageSize,
    toCard,
    toCover,
    states,
    hidden,
    replacePage,
  }: UseWholeItemsParams<E, C>,
): WholeItems<E, C> {
  const isHiding = isHideOn(hidden);
  const matched = items.pipe(
    // A fetch-state change keeps the entries, so the match reruns only on new ones.
    distinctUntilChanged(
      Object.is,
      (list) => list.kind === 'ready' ? list.data : list,
    ),
    map((list): Matched<E, C> => {
      const status = toMatched({ list, matches, term, toCard });
      const entries = entriesOf(status);

      return { status, entries, cover: toFirstCover(entries, toCover) };
    }),
  );

  const view = combineLatest([
    matched,
    useEyeJudge<CardedEntry<E, C>>(withHeldHide({ states, hidden })),
    useUser().dropped,
  ]).pipe(
    map(([$matched, { judge }, $dropped]) =>
      toReading({
        matched: $matched,
        isHiding,
        judge,
        dropped: $dropped,
        page,
        pageSize,
      })
    ),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  return {
    reading: withPageClamp({ reading: view, replacePage }),
    whole: view.pipe(map(({ entries }) => entries)),
  };
}
