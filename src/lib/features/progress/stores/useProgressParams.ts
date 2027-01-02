import {
  EYE_STATES,
  type EyeStates,
} from '#lib/features/filters/EYE_STATES.ts';
import {
  type EyeUpdate,
  useWatchedFilter,
} from '#lib/features/filters/stores/useWatchedFilter.ts';
import type { ProgressListFilter } from '#lib/features/lists/ProgressListFilter.ts';
import { toProgressFilters } from '#lib/features/progress/_internal/toProgressFilters.ts';
import { toProgressList } from '#lib/features/progress/_internal/toProgressList.ts';
import {
  PROGRESS_SORTS,
  type ProgressSortBy,
  type ProgressView,
} from '#lib/features/progress/PROGRESS_SORTS.ts';
import type { ProgressFilters } from '#lib/features/progress/ProgressFilters.ts';
import { ANY_VALUE } from '#lib/features/view-params/ANY_VALUE.ts';
import { ITEM_ID } from '#lib/features/view-params/ITEM_ID.ts';
import { pushKeepingSearch } from '#lib/features/view-params/pushKeepingSearch.ts';
import {
  type PageParam,
  usePageParam,
} from '#lib/features/view-params/stores/usePageParam.ts';
import type {
  SortList,
  SortParam,
} from '#lib/features/view-params/stores/useSortParam.ts';
import {
  type TermsParam,
  useTermsParam,
} from '#lib/features/view-params/stores/useTermsParam.ts';
import { useViewParam } from '#lib/features/view-params/stores/useViewParam.ts';
import {
  type SortFacts,
  toSortFacts,
} from '#lib/features/view-params/toSortFacts.ts';
import { isShallowEqual } from '#lib/utils/object/isShallowEqual.ts';
import { flipDirection } from '#lib/utils/sort/flipDirection.ts';
import { HIDE_COMPLETED } from '#lib/utils/url/HIDE_COMPLETED.ts';
import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';
import {
  combineLatest,
  distinctUntilChanged,
  firstValueFrom,
  map,
  type Observable,
} from 'rxjs';

type ProgressNarrowing = Readonly<{
  show: number | null;
  list: ProgressListFilter | null;
}>;

export type ProgressParams = PageParam & {
  filters: Observable<ProgressFilters>;
  sortFacts: Observable<SortFacts>;
  states: Observable<EyeStates>;
  // Every hidden state, since each Hide is made before the rows are paged.
  hidden: Observable<EyeStates>;
  terms: TermsParam;
  show: Observable<number | null>;
  list: Observable<ProgressListFilter | null>;
  // Both filters at once, null while neither applies.
  narrowing: Observable<ProgressNarrowing | null>;
  setView(view: ProgressView): Promise<void>;
  selectSort(by: ProgressSortBy<ProgressView>): Promise<void>;
  reverseSort(): Promise<void>;
  setStates(update: EyeUpdate): Promise<void>;
  clearShow(): Promise<void>;
  clearList(): Promise<void>;
};

// Generic, so each view's arm gets back a sort of its own names; undefined is no change.
type SortChange = <K extends string>(
  sort: SortParam<K>,
  sorts: SortList<SortParam<K>>,
) => SortParam<K> | undefined;

const NOT_NARROWED = { show: null, list: null } as const;

const toShow = (value: string | null) => value === null ? null : Number(value);

const toList = (value: string | null) =>
  value === null ? null : toProgressList(value);

function toNarrowing(
  values: Readonly<Record<'show' | 'list', string | null>>,
): ProgressNarrowing | null {
  const narrowing = { show: toShow(values.show), list: toList(values.list) };
  return narrowing.show === null && narrowing.list === null ? null : narrowing;
}

const isSamePath = (a: ProgressFilters, b: ProgressFilters) =>
  UrlBuilder.progress(a) === UrlBuilder.progress(b);

function withSort(
  filters: ProgressFilters,
  change: SortChange,
): ProgressFilters | undefined {
  if (filters.view === 'dropped') {
    const sort = change(filters.sort, PROGRESS_SORTS.dropped);
    return sort && { view: filters.view, sort };
  }

  const sort = change(filters.sort, PROGRESS_SORTS.watched);
  return sort && { view: filters.view, sort };
}

export function useProgressParams(
  filters: Observable<string>,
): ProgressParams {
  const { page, replacePage, withPageDropped } = usePageParam();
  const { states, hidden, set: setStates } = useWatchedFilter({
    hide: HIDE_COMPLETED,
    repaging: EYE_STATES,
  });
  const narrowed = useViewParam({ show: ITEM_ID, list: ANY_VALUE });
  const current = filters.pipe(
    map(toProgressFilters),
    distinctUntilChanged(isSamePath),
  );

  // `show` and `list` filter the watched view only; one URL change moves both in one emission.
  const watchedValues = combineLatest({
    shown: current,
    values: narrowed.values,
  }).pipe(
    map(({ shown, values }) =>
      shown.view === 'watched' ? values : NOT_NARROWED
    ),
    distinctUntilChanged(isShallowEqual),
  );
  const onWatchedView = (key: 'show' | 'list') =>
    watchedValues.pipe(map((values) => values[key]), distinctUntilChanged());

  const pushSort = (change: SortChange) =>
    pushKeepingSearch(async () => {
      const next = withSort(await firstValueFrom(current), change);
      return next && UrlBuilder.progress(next);
    });

  return {
    filters: current,
    sortFacts: current.pipe(
      map(({ view, sort }) => toSortFacts(sort, PROGRESS_SORTS[view])),
      distinctUntilChanged(isShallowEqual),
    ),
    states,
    hidden,
    terms: useTermsParam(),
    show: onWatchedView('show').pipe(map(toShow)),
    // Two values it cannot read both read null.
    list: onWatchedView('list').pipe(map(toList), distinctUntilChanged()),
    narrowing: watchedValues.pipe(map(toNarrowing)),
    setView: (view) =>
      pushKeepingSearch(UrlBuilder.progress({ view }), {
        show: null,
        list: null,
      }),
    selectSort: (by) =>
      pushSort((_sort, sorts) => sorts.find((each) => each.by === by)),
    reverseSort: () =>
      pushSort(({ by, how }) => ({ by, how: flipDirection(how) })),
    setStates,
    clearShow: () => withPageDropped(narrowed.set({ show: null })),
    clearList: () => withPageDropped(narrowed.set({ list: null })),
    page,
    replacePage,
  };
}
