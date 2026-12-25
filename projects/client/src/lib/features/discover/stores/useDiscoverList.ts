import {
  type DiscoverCardData,
  type DiscoverCardInput,
  toDiscoverCard,
} from '$lib/features/discover/toDiscoverCard.ts';
import { toIgnoreWatchedFilter } from '$lib/features/discover/toIgnoreWatchedFilter.ts';
import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import {
  type PagedReading,
  usePagedItems,
  type UsePagedItemsParams,
} from '$lib/features/paging/stores/usePagedItems.ts';
import type { DiscoverView } from '$lib/requests/models/DiscoverPeriod.ts';
import type { FilterParams } from '$lib/requests/models/FilterParams.ts';
import { movieAnticipatedQuery } from '$lib/requests/queries/movies/movieAnticipatedQuery.ts';
import { movieFavoritedQuery } from '$lib/requests/queries/movies/movieFavoritedQuery.ts';
import { moviePopularQuery } from '$lib/requests/queries/movies/moviePopularQuery.ts';
import { movieTrendingQuery } from '$lib/requests/queries/movies/movieTrendingQuery.ts';
import { movieWatchedQuery } from '$lib/requests/queries/movies/movieWatchedQuery.ts';
import { showAnticipatedQuery } from '$lib/requests/queries/shows/showAnticipatedQuery.ts';
import { showFavoritedQuery } from '$lib/requests/queries/shows/showFavoritedQuery.ts';
import { showPopularQuery } from '$lib/requests/queries/shows/showPopularQuery.ts';
import { showTrendingQuery } from '$lib/requests/queries/shows/showTrendingQuery.ts';
import { showWatchedQuery } from '$lib/requests/queries/shows/showWatchedQuery.ts';
import { DISCOVER_PAGE_SIZE } from '$lib/utils/DISCOVER_PAGE_SIZE.ts';
import { map, type Observable } from 'rxjs';

export type DiscoverPagedView =
  & DiscoverView
  & { kind: 'trending' | 'popular' | 'anticipated' | 'watched' | 'favorited' };

export type DiscoverListValues = Readonly<{
  view: DiscoverPagedView;
  page: number;
  // Hide Watched reads the API's unwatched list: a read of its own.
  hidesWatched: boolean;
}>;

type DiscoverEntry = DiscoverCardInput['entry'];

type EntryOf<K extends DiscoverCardInput['kind']> = Extract<
  DiscoverCardInput,
  { kind: K }
>['entry'];

export type DiscoverListReading = PagedReading<DiscoverEntry, DiscoverCardData>;

type UseDiscoverListParams = {
  values: DiscoverListValues;
  states: Observable<EyeStates>;
  replacePage: (page: number) => void;
};

type Paging =
  & Omit<UseDiscoverListParams, 'values'>
  & Pick<DiscoverListValues, 'page' | 'hidesWatched'>;

type ArmParams<E extends DiscoverEntry, P> =
  & Pick<
    UsePagedItemsParams<
      E,
      P & Pick<FilterParams, 'filter'>,
      DiscoverCardData
    >,
    'query' | 'toCard'
  >
  & { params: P };

function useArm<E extends DiscoverEntry, P>(
  { query, params, toCard }: ArmParams<E, P>,
  { page, hidesWatched, states, replacePage }: Paging,
): Observable<DiscoverListReading> {
  const reading = usePagedItems({
    query,
    params: {
      ...params,
      filter: toIgnoreWatchedFilter(hidesWatched),
    },
    page,
    pageSize: DISCOVER_PAGE_SIZE,
    toCard,
    toCover: (entry) => entry.cover.url.full,
    states,
    replacePage,
  });

  // The server applied Hide Watched, so an empty answer is the only sign of it.
  return reading.pipe(
    map((current) => ({
      ...current,
      isEmptiedByHide: current.isEmptiedByHide ||
        (hidesWatched && current.status.kind === 'empty'),
    })),
  );
}

export function useDiscoverList(
  { values: { view, page, hidesWatched }, states, replacePage }:
    UseDiscoverListParams,
): Observable<DiscoverListReading> {
  const paging = { page, hidesWatched, states, replacePage };
  const isMovie = view.type === 'movie';

  switch (view.kind) {
    case 'trending': {
      const toCard = (entry: EntryOf<'trending'>) =>
        toDiscoverCard({ kind: 'trending', entry });
      return isMovie
        ? useArm({ query: movieTrendingQuery, params: {}, toCard }, paging)
        : useArm({ query: showTrendingQuery, params: {}, toCard }, paging);
    }
    case 'popular': {
      const toCard = (entry: EntryOf<'popular'>) =>
        toDiscoverCard({ kind: 'popular', entry });
      return isMovie
        ? useArm({ query: moviePopularQuery, params: {}, toCard }, paging)
        : useArm({ query: showPopularQuery, params: {}, toCard }, paging);
    }
    case 'anticipated': {
      const toCard = (entry: EntryOf<'anticipated'>) =>
        toDiscoverCard({ kind: 'anticipated', entry });
      return isMovie
        ? useArm({ query: movieAnticipatedQuery, params: {}, toCard }, paging)
        : useArm({ query: showAnticipatedQuery, params: {}, toCard }, paging);
    }
    case 'watched': {
      const params = { period: view.period };
      const toCard = (entry: EntryOf<'watched'>) =>
        toDiscoverCard({ kind: 'watched', entry });
      return isMovie
        ? useArm({ query: movieWatchedQuery, params, toCard }, paging)
        : useArm({ query: showWatchedQuery, params, toCard }, paging);
    }
    case 'favorited': {
      const params = { period: view.period };
      const toCard = (entry: EntryOf<'favorited'>) =>
        toDiscoverCard({ kind: 'favorited', entry });
      return isMovie
        ? useArm({ query: movieFavoritedQuery, params, toCard }, paging)
        : useArm({ query: showFavoritedQuery, params, toCard }, paging);
    }
  }
}
