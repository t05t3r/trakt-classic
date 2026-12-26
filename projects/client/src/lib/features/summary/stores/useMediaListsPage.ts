import {
  type PageReading,
  toPageReading,
} from '$lib/features/paging/toPageReading.ts';
import { withPageClamp } from '$lib/features/paging/withPageClamp.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import { titleListsQuery } from '$lib/features/summary/titleListsQuery.ts';
import { usePageParam } from '$lib/features/view-params/stores/usePageParam.ts';
import { useViewParam } from '$lib/features/view-params/stores/useViewParam.ts';
import {
  type MediaListsSort,
  MediaListsSortSchema,
} from '$lib/requests/models/MediaListsSort.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import type { Paginatable } from '$lib/requests/models/Paginatable.ts';
import type { ApiListsType } from '$lib/requests/models/TitleListsType.ts';
import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import { DEFAULT_MEDIA_LISTS_SORT } from '$lib/utils/url/DEFAULT_MEDIA_LISTS_SORT.ts';
import { identity, map, type Observable } from 'rxjs';
import { TITLE_LISTS_PAGE_SIZE } from './_internal/TITLE_LISTS_PAGE_SIZE.ts';

const SPEC = {
  sort: {
    values: MediaListsSortSchema.options,
    fallback: DEFAULT_MEDIA_LISTS_SORT,
  },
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

// The address is taken at each read, so a new title's reads use its own query.
export function useMediaListsPage(address: () => TitleAddress): {
  sort: Observable<MediaListsSort>;
  page: Observable<number>;
  selectSort(sort: MediaListsSort): Promise<void>;
  read(values: MediaListsReadValues): Observable<MediaListsReading>;
} {
  const { values, set } = useViewParam(SPEC);
  const { page, replacePage, withPageDropped } = usePageParam();

  return {
    sort: values.pipe(map(({ sort }) => sort)),
    page,
    // Popularity, the fallback, never reaches the URL.
    selectSort: (sort) => withPageDropped(set({ sort })),
    read: (current) =>
      withPageClamp({
        reading: useQuery(
          titleListsQuery({
            address: address(),
            ...current,
            limit: TITLE_LISTS_PAGE_SIZE,
          }),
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
        replacePage,
      }),
  };
}
