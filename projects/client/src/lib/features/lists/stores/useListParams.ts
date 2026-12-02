import { GENRES } from '$lib/features/filters/GENRES.ts';
import {
  useWatchedFilter,
  type WatchedFilter,
} from '$lib/features/filters/stores/useWatchedFilter.ts';
import { DEFAULT_LIST_SORT } from '$lib/features/lists/_internal/DEFAULT_LIST_SORT.ts';
import { LIST_SORT } from '$lib/features/lists/LIST_SORT.ts';
import type { ListDisplayType } from '$lib/features/lists/LIST_TYPES.ts';
import {
  type PageParam,
  usePageParam,
} from '$lib/features/view-params/stores/usePageParam.ts';
import {
  type SortList,
  type SortParam,
  useSortParam,
} from '$lib/features/view-params/stores/useSortParam.ts';
import { useViewParam } from '$lib/features/view-params/stores/useViewParam.ts';
import type { SortBy } from '$lib/models/SortBy.ts';
import { distinctUntilChanged, map, type Observable } from 'rxjs';

export type ListParams<T extends ListDisplayType> = PageParam & {
  types: ReadonlyArray<T>;
  sort: Observable<SortParam<SortBy>>;
  sorts: SortList<SortParam<SortBy>>;
  type: Observable<T | null>;
  genre: Observable<string | null>;
  watched: Observable<WatchedFilter | null>;
  selectSort(by: SortBy): Promise<void>;
  reverseSort(): Promise<void>;
  setType(type: T | null): Promise<void>;
  setGenre(genre: string | null): Promise<void>;
  setWatched(filter: WatchedFilter | null): Promise<void>;
};

export function useListParams<T extends ListDisplayType>(
  { types, defaultSort = DEFAULT_LIST_SORT }: {
    types: ReadonlyArray<T>;
    defaultSort?: SortParam<SortBy>;
  },
): ListParams<T> {
  // The default leads, so a bare URL reads it, and its key keeps one entry.
  const sorts: SortList<SortParam<SortBy>> = [
    defaultSort,
    ...LIST_SORT.sorts.filter(({ by }) => by !== defaultSort.by),
  ];
  const sorting = useSortParam({ param: LIST_SORT.param, sorts });
  const watched = useWatchedFilter();
  const { page, replacePage, withPageDropped } = usePageParam();
  const { values, set } = useViewParam({
    display: { values: types, fallback: null },
    genres: { values: GENRES, fallback: null },
  });

  return {
    types,
    sort: sorting.sort,
    sorts,
    type: values.pipe(
      map(({ display }) => types.find((type) => type === display) ?? null),
      distinctUntilChanged(),
    ),
    genre: values.pipe(map(({ genres }) => genres), distinctUntilChanged()),
    page,
    watched: watched.filter,
    selectSort: (by) => withPageDropped(sorting.select(by)),
    reverseSort: () => withPageDropped(sorting.reverse()),
    setType: (type) => withPageDropped(set({ display: type })),
    setGenre: (genre) => withPageDropped(set({ genres: genre })),
    setWatched: watched.set,
    replacePage,
  };
}
