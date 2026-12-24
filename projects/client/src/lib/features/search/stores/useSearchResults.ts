import type { WatchedFilter } from '$lib/features/filters/stores/useWatchedFilter.ts';
import {
  type ListItemCard,
  toListItemCard,
} from '$lib/features/media-card/toListItemCard.ts';
import { toListItemCover } from '$lib/features/media-card/toListItemCover.ts';
import {
  type PagedReading,
  type PagedRow,
  usePagedItems,
} from '$lib/features/paging/stores/usePagedItems.ts';
import {
  type PageReading,
  toPageReading,
} from '$lib/features/paging/toPageReading.ts';
import { withPageClamp } from '$lib/features/paging/withPageClamp.ts';
import type { InfiniteQuery } from '$lib/features/query/models/InfiniteQuery.ts';
import { useInfiniteQuery } from '$lib/features/query/useQuery.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import type { PersonSummary } from '$lib/requests/models/PersonSummary.ts';
import { popularListsQuery } from '$lib/requests/queries/lists/popularListsQuery.ts';
import { searchListsQuery } from '$lib/requests/queries/search/searchListsQuery.ts';
import {
  type MediaSearchHit,
  searchMediaQuery,
} from '$lib/requests/queries/search/searchMediaQuery.ts';
import { searchPeopleQuery } from '$lib/requests/queries/search/searchPeopleQuery.ts';
import { map, type Observable } from 'rxjs';
import type { SearchResultsValues } from '../toResultsValues.ts';

const RESULTS_PAGE_SIZE = 36;

export type MediaResultRow = PagedRow<MediaSearchHit, ListItemCard>;

export type SearchResultsReading =
  | { kind: 'media' } & PagedReading<MediaSearchHit, ListItemCard>
  | { kind: 'people' } & PageReading<PersonSummary>
  | { kind: 'lists' } & PageReading<MediaListSummary>;

type UseSearchResultsParams = {
  values: SearchResultsValues;
  watched: Observable<WatchedFilter | null>;
  replacePage: (page: number) => void;
};

type ReadPageParams<E> = Pick<UseSearchResultsParams, 'replacePage'> & {
  query: InfiniteQuery<E>;
  page: number;
};

function readPage<E>(
  { query, page, replacePage }: ReadPageParams<E>,
): Observable<PageReading<E>> {
  const reading = useInfiniteQuery(query).pipe(
    map((result) =>
      toPageReading({ result, pageOf: ({ pages }) => pages.at(0), page })
    ),
  );

  return withPageClamp({ reading, page, replacePage });
}

export function useSearchResults(
  { values, watched, replacePage }: UseSearchResultsParams,
): Observable<SearchResultsReading> {
  const { kind, page } = values;
  const paging = { page, limit: RESULTS_PAGE_SIZE };

  switch (kind) {
    case 'media':
      return usePagedItems({
        query: searchMediaQuery,
        params: {
          type: values.type,
          query: values.term,
          limit: RESULTS_PAGE_SIZE,
        },
        page,
        pageSize: RESULTS_PAGE_SIZE,
        toCard: toListItemCard,
        toCover: toListItemCover,
        watched,
        replacePage,
      }).pipe(map((reading) => ({ kind, ...reading })));
    case 'people':
      return readPage({
        query: searchPeopleQuery({ query: values.term, ...paging }),
        page,
        replacePage,
      }).pipe(map((reading) => ({ kind, ...reading })));
    case 'lists':
      return readPage({
        query: values.popular
          ? popularListsQuery({ type: values.popular, ...paging })
          : searchListsQuery({ query: values.term, ...paging }),
        page,
        replacePage,
      }).pipe(map((reading) => ({ kind, ...reading })));
  }
}
