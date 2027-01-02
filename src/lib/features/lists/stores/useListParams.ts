import { GENRES } from '#lib/features/filters/GENRES.ts';
import { EYE_STATES, type EyeStates } from '#lib/features/filters/EYE_STATES.ts';
import { type EyeUpdate, useWatchedFilter } from '#lib/features/filters/stores/useWatchedFilter.ts';
import { DEFAULT_LIST_SORT } from '#lib/features/lists/_internal/DEFAULT_LIST_SORT.ts';
import { LIST_SORT } from '#lib/features/lists/LIST_SORT.ts';
import type { ListDisplayType } from '#lib/features/lists/LIST_TYPES.ts';
import { type PageParam, usePageParam } from '#lib/features/view-params/stores/usePageParam.ts';
import {
  type SortEntry,
  type SortList,
  type SortParam,
  useSortParam,
} from '#lib/features/view-params/stores/useSortParam.ts';
import { type TermsParam, useTermsParam } from '#lib/features/view-params/stores/useTermsParam.ts';
import { useViewParam } from '#lib/features/view-params/stores/useViewParam.ts';
import type { SortFacts } from '#lib/features/view-params/toSortFacts.ts';
import { distinctUntilChanged, map, type Observable } from 'rxjs';

export type ListParams<T extends ListDisplayType> = PageParam & {
  types: ReadonlyArray<T>;
  sort: Observable<SortParam<string>>;
  sortFacts: Observable<SortFacts>;
  sorts: SortList<SortEntry<string>>;
  type: Observable<T | null>;
  genre: Observable<string | null>;
  states: Observable<EyeStates>;
  // Every hidden state, since a Hide is made before the entries are paged.
  hidden: Observable<EyeStates>;
  terms: TermsParam;
  selectSort(by: string): Promise<void>;
  reverseSort(): Promise<void>;
  setType(type: T | null): Promise<void>;
  setGenre(genre: string | null): Promise<void>;
  setStates(update: EyeUpdate): Promise<void>;
};

export function useListParams<T extends ListDisplayType>({
  types,
  defaultSort = DEFAULT_LIST_SORT,
}: {
  types: ReadonlyArray<T>;
  defaultSort?: SortParam<string>;
}): ListParams<T> {
  // The default leads, so a bare URL reads it, and its key keeps one entry.
  const sorts: SortList<SortEntry<string>> = [
    defaultSort,
    ...LIST_SORT.sorts.filter(({ by }) => by !== defaultSort.by),
  ];
  const sorting = useSortParam({ param: LIST_SORT.param, sorts });
  const {
    states,
    hidden,
    set: setStates,
  } = useWatchedFilter({
    repaging: EYE_STATES,
  });
  const { page, replacePage, withPageDropped } = usePageParam();
  const { values, set } = useViewParam({
    display: { values: types, fallback: null },
    genres: { values: GENRES, fallback: null },
  });

  return {
    types,
    sort: sorting.sort,
    sortFacts: sorting.facts,
    sorts,
    type: values.pipe(
      map(({ display }) => display),
      distinctUntilChanged(),
    ),
    genre: values.pipe(
      map(({ genres }) => genres),
      distinctUntilChanged(),
    ),
    page,
    states,
    hidden,
    terms: useTermsParam(),
    selectSort: (by) => withPageDropped(sorting.select(by)),
    reverseSort: () => withPageDropped(sorting.reverse()),
    setType: (type) => withPageDropped(set({ display: type })),
    setGenre: (genre) => withPageDropped(set({ genres: genre })),
    setStates,
    replacePage,
  };
}
