import type { MediaType } from '$lib/requests/models/MediaType.ts';
import type { CrewPositions } from '$lib/requests/models/CrewPosition.ts';
import type { CalendarView } from '$lib/requests/models/CalendarTab.ts';
import type {
  DiscoverPeriod,
  DiscoverView,
} from '$lib/requests/models/DiscoverPeriod.ts';
import type { LandingError } from '$lib/features/auth/models/LandingError.ts';
import type { WatchedFilter } from '$lib/features/filters/stores/useWatchedFilter.ts';
import type { HistoryItem } from '$lib/features/history/HISTORY_ITEM_TYPES.ts';
import type { HistoryType } from '$lib/features/history/HISTORY_TYPES.ts';
import type { ProgressListFilter } from '$lib/features/lists/ProgressListFilter.ts';
import type { RatingFilter } from '$lib/features/media-actions/RATING_VALUES.ts';
import type { RatingsTypeFilter } from '$lib/features/ratings/RATINGS_TYPES.ts';
import type { ProgressSortBy } from '$lib/features/progress/PROGRESS_SORTS.ts';
import type { SortParam } from '$lib/features/view-params/stores/useSortParam.ts';
import { isListRef } from '$lib/requests/models/isListRef.ts';
import type { SearchType } from '$lib/requests/models/SearchType.ts';
import type { SortDirection } from '$lib/requests/models/SortDirection.ts';
import type {
  ApiListsType,
  TitleListsSegment,
  TitleListsType,
} from '$lib/requests/models/TitleListsType.ts';
import { formatLocalDate } from '$lib/utils/date/formatLocalDate.ts';
import { SPECIALS } from '$lib/utils/media/SPECIALS.ts';
import { buildParamString } from './buildParamString.ts';
import { SIGNED_IN_ALIAS } from './SIGNED_IN_ALIAS.ts';
import { toPageSearch } from './toPageSearch.ts';
import { toTermSearch } from './toTermSearch.ts';
import { toWatchedSearch } from './toWatchedSearch.ts';

type SearchUrlParams = {
  type?: SearchType;
  // The kind of popular lists; a term drops it.
  listsType?: ApiListsType;
  query?: string;
  page?: number;
  watched?: WatchedFilter | null;
};

type LandingParams = {
  returnTo?: string;
  error?: LandingError;
};

type HistoryGenreParams = {
  type: HistoryType;
  genre: string;
  startAt: string;
};

type RatingsUrlParams = {
  type?: RatingsTypeFilter;
  rating?: RatingFilter;
};

type ProgressSortParams =
  | { view?: 'watched'; sort?: SortParam<ProgressSortBy<'watched'>> }
  | { view: 'dropped'; sort?: SortParam<ProgressSortBy<'dropped'>> };

type ProgressUrlParams = ProgressSortParams & {
  hideCompleted?: boolean;
  show?: number;
  list?: ProgressListFilter;
  page?: number;
};

function toListParam(list: ProgressListFilter | undefined) {
  if (!list) return undefined;
  if (!isListRef(list)) return `${SIGNED_IN_ALIAS}/${list}`;
  if (list.kind === 'official') return String(list.id);

  return `${list.user}/${list.slug}`;
}

type ProgressPath =
  | '/users/me/progress'
  | `/users/me/progress/watched/${ProgressSortBy<'watched'>}/${SortDirection}`
  | '/users/me/progress/dropped'
  | `/users/me/progress/dropped/${ProgressSortBy<'dropped'>}/${SortDirection}`;

// A sort it is given stays in the path, the default included.
function progressPath(params: ProgressSortParams): ProgressPath {
  if (params.view === 'dropped') {
    return params.sort
      ? `/users/me/progress/dropped/${params.sort.by}/${params.sort.how}`
      : '/users/me/progress/dropped';
  }

  return params.sort
    ? `/users/me/progress/watched/${params.sort.by}/${params.sort.how}`
    : '/users/me/progress';
}

type CalendarUrlParams = CalendarView & {
  start?: string;
  watched?: WatchedFilter | null;
};

type CalendarPath = '/calendars' | `/calendars/${string}`;

// Classic links My · Shows & Movies bare, and a week of it under its tab.
function calendarPath(params?: CalendarUrlParams): CalendarPath {
  if (!params) return '/calendars';

  const { target, tab, start } = params;
  if (!start && target === 'my' && tab === 'shows-movies') return '/calendars';

  const path: `/calendars/${string}` = target === 'all'
    ? `/calendars/${tab}`
    : `/calendars/my/${tab}`;
  return start ? `${path}/${start}` : path;
}

type DiscoverListUrlParams = DiscoverView & {
  page?: number;
  watched?: WatchedFilter | null;
};

type PeriodView = Extract<DiscoverView, { period: DiscoverPeriod }>;

type DiscoverPath =
  | `/${MediaType}s/${Exclude<
    DiscoverView['kind'],
    PeriodView['kind'] | 'boxoffice'
  >}`
  | `/${MediaType}s/${PeriodView['kind']}/${DiscoverPeriod}`
  | '/movies/boxoffice';

function discoverPath(view: DiscoverView): DiscoverPath {
  if (view.kind === 'boxoffice') return '/movies/boxoffice';
  if ('period' in view) return `/${view.type}s/${view.kind}/${view.period}`;

  return `/${view.type}s/${view.kind}`;
}

// Keeps the path literal in the type, as SvelteKit's resolve() requires.
function withSearch<Path extends string>(
  path: Path,
  params: Record<string, string | Nil>,
): Path | `${Path}?${string}` {
  const search = buildParamString(params).slice(1);
  return search ? `${path}?${search}` : path;
}

// The path of a movie, show, season or episode page.
export type TitlePath = `/${MediaType}s/${string}`;

type TmdbSeasonParams = {
  id: string;
  season: number;
};

const tmdbSeason = ({ id, season }: TmdbSeasonParams) =>
  `https://www.themoviedb.org/tv/${id}/season/${season}`;

const imdbSeason = (imdbId: string, season: number) => {
  const episodes = `https://www.imdb.com/title/${imdbId}/episodes`;
  if (season === SPECIALS) return episodes;

  return `${episodes}?season=${season}`;
};

export const UrlBuilder = {
  history: {
    home: (
      type?: HistoryType,
    ): '/users/me/history' | `/users/me/history/${HistoryType}` =>
      type ? `/users/me/history/${type}` : '/users/me/history',
    genre: ({ type, genre, startAt }: HistoryGenreParams) =>
      withSearch(`/users/me/history/${type}`, {
        genres: genre,
        start_at: startAt,
      }),
    day: (date: Date) =>
      withSearch('/users/me/history', {
        start_at: formatLocalDate(date),
        days: '1',
      }),
    item: ({ type, id }: HistoryItem) =>
      withSearch(
        type === 'show' || type === 'season'
          ? '/users/me/history/episodes'
          : '/users/me/history',
        { [type]: String(id) },
      ),
  },
  progress: (params: ProgressUrlParams = {}) =>
    withSearch(progressPath(params), {
      hide_completed: params.hideCompleted ? 'true' : undefined,
      show: params.show?.toString(),
      list: toListParam(params.list),
      ...toPageSearch(params.page),
    }),
  ratings: (
    { type = 'all', rating = 'all' }: RatingsUrlParams = {},
  ):
    | '/users/me/ratings'
    | `/users/me/ratings/${RatingsTypeFilter}/${RatingFilter}` =>
    type === 'all' && rating === 'all'
      ? '/users/me/ratings'
      : `/users/me/ratings/${type}/${rating}`,
  landing: (params: LandingParams = {}) => withSearch('/', params),
  auth: {
    login: ({ returnTo }: { returnTo: string }) =>
      withSearch('/auth/login', { returnTo }),
    callback: (): '/auth/callback' => '/auth/callback',
    logout: (): '/auth/logout' => '/auth/logout',
    refresh: (): '/auth/refresh' => '/auth/refresh',
  },
  dashboard: (): '/dashboard' => '/dashboard',
  discoverList: ({ page, watched, ...view }: DiscoverListUrlParams) =>
    withSearch(discoverPath(view), {
      ...toPageSearch(page),
      ...toWatchedSearch(watched ?? null),
    }),
  // Shows & Movies, the default type, is the bare path.
  search: (
    { type = 'media', listsType, query, page, watched }: SearchUrlParams = {},
  ) =>
    withSearch(type === 'media' ? '/search' : `/search/${type}`, {
      ...toTermSearch(query, listsType),
      ...toPageSearch(page),
      ...toWatchedSearch(watched ?? null),
    }),
  requests: (): '/requests' => '/requests',
  calendar: (params?: CalendarUrlParams) =>
    withSearch(calendarPath(params), toWatchedSearch(params?.watched ?? null)),
  show: (
    id: string,
    params: Record<string, string | number> = {},
  ): `/shows/${string}` => `/shows/${id}${buildParamString(params)}`,
  movie: (
    id: string,
    params: Record<string, string | number> = {},
  ): `/movies/${string}` => `/movies/${id}${buildParamString(params)}`,
  people: (id: string, positions?: CrewPositions): `/people/${string}` =>
    `/people/${id}${buildParamString(positions ?? {})}`,
  season: (id: string, season: number): `/shows/${string}/seasons/${number}` =>
    `/shows/${id}/seasons/${season}`,
  episode: (
    id: string,
    season: number,
    episode: number,
  ): `/shows/${string}/seasons/${number}/episodes/${number}` =>
    `/shows/${id}/seasons/${season}/episodes/${episode}`,
  // Personal, the default type, is the bare path.
  titleLists: <Title extends TitlePath>(
    title: Title,
    type: TitleListsType = 'personal',
  ): `${Title}/lists` | `${Title}/lists/${TitleListsSegment}` =>
    type === 'personal' ? `${title}/lists` : `${title}/lists/${type}`,
  users: (id: string) => ({
    lists: (slug: string): `/users/${string}/lists/${string}` =>
      `/users/${id}/lists/${slug}`,
  }),
  lists: {
    official: (id: number): `/lists/official/${number}` =>
      `/lists/official/${id}`,
    home: (): '/users/me/lists' => '/users/me/lists',
    liked: (): '/users/me/liked-lists' => '/users/me/liked-lists',
    likedOfficial: (): '/users/me/liked-lists/official' =>
      '/users/me/liked-lists/official',
    watchlist: (user: string): `/users/${string}/watchlist` =>
      `/users/${user}/watchlist`,
    favorites: (user: string): `/users/${string}/favorites` =>
      `/users/${user}/favorites`,
  },
  external: {
    imdb: {
      media: (imdbId: string) => `https://www.imdb.com/title/${imdbId}`,
      season: imdbSeason,
    },
    tmdb: {
      media: (tmdbId: string, type: 'tv' | 'movie') =>
        `https://www.themoviedb.org/${type}/${tmdbId}`,
      season: tmdbSeason,
      episode: (
        { id, season, episode }: TmdbSeasonParams & { episode: number },
      ) => `${tmdbSeason({ id, season })}/episode/${episode}`,
    },
  },
};
