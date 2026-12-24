import {
  type PageReading,
  toPageReading,
} from '$lib/features/paging/toPageReading.ts';
import { withPageClamp } from '$lib/features/paging/withPageClamp.ts';
import type { CreateQueryOptions } from '$lib/features/query/QueryOptions.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import { usePageParam } from '$lib/features/view-params/stores/usePageParam.ts';
import { useViewParam } from '$lib/features/view-params/stores/useViewParam.ts';
import {
  type MediaListsSort,
  MediaListsSortSchema,
} from '$lib/requests/models/MediaListsSort.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import type { Paginatable } from '$lib/requests/models/Paginatable.ts';
import type { ApiListsType } from '$lib/requests/models/TitleListsType.ts';
import { distinctUntilChanged, identity, map, type Observable } from 'rxjs';
import { TITLE_LISTS_PAGE_SIZE } from './_internal/TITLE_LISTS_PAGE_SIZE.ts';

const SORTS = MediaListsSortSchema.options;

const SPEC = {
  sort: { values: SORTS, fallback: 'popular' },
};

type ListsPage = Paginatable<MediaListSummary>;

export type MediaListsReadValues = Readonly<{
  type: ApiListsType;
  sort: MediaListsSort;
  page: number;
}>;

export type MediaListsReading =
  & Omit<PageReading<MediaListSummary>, 'meta'>
  // The type's count, unknown until the page lands.
  & Readonly<{ itemCount: number | undefined }>;

type UseMediaListsPageParams = {
  listsQueryOf: (
    values: MediaListsReadValues & { limit: number },
  ) => CreateQueryOptions<ListsPage, Error>;
};

export function useMediaListsPage({ listsQueryOf }: UseMediaListsPageParams): {
  sort: Observable<MediaListsSort>;
  page: Observable<number>;
  selectSort(sort: MediaListsSort): Promise<void>;
  read(values: MediaListsReadValues): Observable<MediaListsReading>;
} {
  const { values, set } = useViewParam(SPEC);
  const { page, replacePage, withPageDropped } = usePageParam();

  return {
    sort: values.pipe(
      map(({ sort }) => SORTS.find((value) => value === sort) ?? 'popular'),
      distinctUntilChanged(),
    ),
    page,
    // Popularity, the fallback, never reaches the URL.
    selectSort: (sort) => withPageDropped(set({ sort })),
    read: (current) =>
      withPageClamp({
        reading: useQuery(
          listsQueryOf({ ...current, limit: TITLE_LISTS_PAGE_SIZE }),
        ).pipe(
          map((result) =>
            toPageReading({
              result,
              pageOf: identity<ListsPage>,
              page: current.page,
            })
          ),
          map(({ meta, ...reading }) => ({
            ...reading,
            itemCount: meta?.itemCount,
          })),
        ),
        page: current.page,
        replacePage,
      }),
  };
}
