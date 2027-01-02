import { http, HttpResponse } from 'msw';
import { noContent } from '#mocks/noContent.ts';
import { pageHeaders } from '#mocks/pageHeaders.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { LIST_TYPES } from '#lib/features/lists/LIST_TYPES.ts';
import { toListTypeSegment } from '#lib/features/lists/toListTypeSegment.ts';
import { FOREIGN_LIST_ID_URL } from '#mocks/data/lists/FOREIGN_LIST_ID_URL.ts';
import { FOREIGN_LIST_ITEMS_URL } from '#mocks/data/lists/FOREIGN_LIST_ITEMS_URL.ts';
import { FOREIGN_LIST_URL } from '#mocks/data/lists/FOREIGN_LIST_URL.ts';
import { ForeignListItemsResponseMock } from '#mocks/data/lists/response/ForeignListItemsResponseMock.ts';
import { ForeignListSummaryResponseMock } from '#mocks/data/lists/response/ForeignListSummaryResponseMock.ts';
import { ListedMoviesResponseMock } from '#mocks/data/lists/response/ListedMoviesResponseMock.ts';
import { ListedShowsResponseMock } from '#mocks/data/lists/response/ListedShowsResponseMock.ts';
import { HereticListsMappedMock } from '#mocks/data/summary/movies/heretic/mapped/HereticListsMappedMock.ts';
import { PERSONAL_MEDIA_LIST } from '#mocks/data/lists/PERSONAL_MEDIA_LIST.ts';
import { SHARED_LIST } from '#mocks/data/lists/SHARED_LIST.ts';
import { WatchlistPreviewResponseMock } from '#mocks/data/sync/response/WatchlistPreviewResponseMock.ts';
import { UserProfileHarryMappedMock } from '#mocks/data/users/mapped/UserProfileHarryMappedMock.ts';
import { LikedListsResponseMock } from '#mocks/data/users/response/LikedListsResponseMock.ts';
import { PersonalListsResponseMock } from '#mocks/data/users/response/PersonalListsResponseMock.ts';
import { RatedShowsResponseMock } from '#mocks/data/users/response/RatedShowsResponseMock.ts';
import { DroppedShowsResponseMock } from '#mocks/data/users/response/DroppedShowsResponseMock.ts';
import { ListItemIdsResponseMock } from '#mocks/data/users/response/ListItemIdsResponseMock.ts';
import { ActivityHistoryResponseMock } from '#mocks/data/users/response/ActivityHistoryResponseMock.ts';
import { EpisodeActivityHistoryResponseMock } from '#mocks/data/users/response/EpisodeActivityHistoryResponseMock.ts';
import { ExtendedUserSettingsResponseMock } from '#mocks/data/users/response/ExtendedUserSettingsResponseMock.ts';
import { CollaborationListsResponseMock } from '#mocks/data/users/response/CollaborationListsResponseMock.ts';
import { FavoritedMediaResponseMock } from '#mocks/data/users/response/FavoritedMediaResponseMock.ts';
import { FavoritedMoviesResponseMock } from '#mocks/data/users/response/FavoritedMoviesResponseMock.ts';
import { FavoritedShowsResponseMock } from '#mocks/data/users/response/FavoritedShowsResponseMock.ts';
import { MovieActivityHistoryResponseMock } from '#mocks/data/users/response/MovieActivityHistoryResponseMock.ts';
import { RatedEpisodesResponseMock } from '#mocks/data/users/response/RatedEpisodesResponseMock.ts';
import { RatedMoviesResponseMock } from '#mocks/data/users/response/RatedMoviesResponseMock.ts';
import { RatedSeasonsResponseMock } from '#mocks/data/users/response/RatedSeasonsResponseMock.ts';
import { ShowActivityHistoryResponseMock } from '#mocks/data/users/response/ShowActivityHistoryResponseMock.ts';
import { UserRatingsResponseMock } from '#mocks/data/users/response/UserRatingsResponseMock.ts';
import { UserStatsResponseMock } from '#mocks/data/users/response/UserStatsResponseMock.ts';
import { WatchedMoviesResponseMock } from '#mocks/data/users/response/WatchedMoviesResponseMock.ts';
import { WatchedShowsMinimalResponseMock } from '#mocks/data/users/response/WatchedShowsMinimalResponseMock.ts';
import { WatchedShowsResponseMock } from '#mocks/data/users/response/WatchedShowsResponseMock.ts';
import { COLLABORATIONS_URL } from '#mocks/data/users/COLLABORATIONS_URL.ts';
import { DROP_URL } from '#mocks/data/users/DROP_URL.ts';
import { DROPPED_URL } from '#mocks/data/users/DROPPED_URL.ts';
import { HISTORY_EPISODES_URL } from '#mocks/data/users/HISTORY_EPISODES_URL.ts';
import { HISTORY_MOVIES_URL } from '#mocks/data/users/HISTORY_MOVIES_URL.ts';
import { HISTORY_SHOWS_URL } from '#mocks/data/users/HISTORY_SHOWS_URL.ts';
import { HISTORY_URL } from '#mocks/data/users/HISTORY_URL.ts';
import { LIKED_LISTS_URL } from '#mocks/data/users/LIKED_LISTS_URL.ts';
import { listItemsUrl } from '#mocks/data/users/listItemsUrl.ts';
import { LISTS_URL } from '#mocks/data/users/LISTS_URL.ts';
import { OWN_COMMENT_REACTIONS_URL } from '#mocks/data/users/OWN_COMMENT_REACTIONS_URL.ts';
import { RESTORE_URL } from '#mocks/data/users/RESTORE_URL.ts';
import { SHARED_ITEMS_URL } from '#mocks/data/users/SHARED_ITEMS_URL.ts';
import { HIDE_PROGRESS_URL } from '#mocks/data/users/HIDE_PROGRESS_URL.ts';
import { UNHIDE_PROGRESS_URL } from '#mocks/data/users/UNHIDE_PROGRESS_URL.ts';
import { USER_FAVORITES_URL } from '#mocks/data/users/USER_FAVORITES_URL.ts';
import { USER_RATINGS_URL } from '#mocks/data/users/USER_RATINGS_URL.ts';
import { USER_SETTINGS_URL } from '#mocks/data/users/USER_SETTINGS_URL.ts';
import { USER_STATS_URL } from '#mocks/data/users/USER_STATS_URL.ts';
import { USER_WATCHLIST_URL } from '#mocks/data/users/USER_WATCHLIST_URL.ts';
import { WATCHED_MOVIES_URL } from '#mocks/data/users/WATCHED_MOVIES_URL.ts';
import { WATCHED_SHOWS_URL } from '#mocks/data/users/WATCHED_SHOWS_URL.ts';

export const users = [
  http.get(USER_SETTINGS_URL, () => {
    return HttpResponse.json(ExtendedUserSettingsResponseMock);
  }),
  http.get(USER_STATS_URL, () => {
    return HttpResponse.json(UserStatsResponseMock);
  }),
  http.get(
    DROPPED_URL,
    () =>
      HttpResponse.json(DroppedShowsResponseMock, {
        headers: pageHeaders(),
      }),
  ),
  http.post(
    DROP_URL,
    () => new HttpResponse(null, { status: 201 }),
  ),
  http.post(
    RESTORE_URL,
    () => new HttpResponse(null, { status: 200 }),
  ),
  http.post(
    HIDE_PROGRESS_URL,
    () => new HttpResponse(null, { status: 201 }),
  ),
  http.post(
    UNHIDE_PROGRESS_URL,
    () => new HttpResponse(null, { status: 200 }),
  ),
  // No show hides a season unless a spec serves one.
  http.get(HIDE_PROGRESS_URL, () => HttpResponse.json([])),
  http.get(WATCHED_SHOWS_URL, (response) => {
    const { searchParams } = new URL(response.request.url);
    const extended = searchParams.get('extended');
    const page = Number(searchParams.get('page') ?? 1);

    if (page > 1) {
      return HttpResponse.json({});
    }

    return HttpResponse.json(
      extended === 'min'
        ? WatchedShowsMinimalResponseMock
        : WatchedShowsResponseMock,
    );
  }),
  http.get(WATCHED_MOVIES_URL, (response) => {
    const { searchParams } = new URL(response.request.url);
    const page = Number(searchParams.get('page') ?? 1);

    if (page > 1) {
      return HttpResponse.json({});
    }

    return HttpResponse.json(WatchedMoviesResponseMock);
  }),
  http.get(USER_WATCHLIST_URL, ({ params, request }) => {
    const page = Number(new URL(request.url).searchParams.get('page') ?? 1);

    if (page > 1) {
      return HttpResponse.json([], { headers: pageHeaders() });
    }

    const listed = LIST_TYPES.watchlist.find((type) =>
      toListTypeSegment(type) === params.type
    );

    return HttpResponse.json(
      WatchlistPreviewResponseMock.filter((item) =>
        params.type === 'all' || item.type === listed
      ),
      { headers: pageHeaders() },
    );
  }),
  // Before the seasons glob below, which would answer a typed seasons read too.
  http.get(USER_RATINGS_URL, ({ params }) => {
    const ratings = String(params.rating).split(',');

    return HttpResponse.json(
      UserRatingsResponseMock.filter(({ type, rating }) =>
        (params.type === 'all' || params.type === toListTypeSegment(type)) &&
        ratings.includes(String(rating))
      ),
      { headers: pageHeaders() },
    );
  }),
  http.get('http://localhost/users/me/ratings/movies', () => {
    return HttpResponse.json(RatedMoviesResponseMock);
  }),
  http.get('http://localhost/users/me/ratings/shows', () => {
    return HttpResponse.json(RatedShowsResponseMock);
  }),
  http.get('http://localhost/users/me/ratings/seasons*', () => {
    return HttpResponse.json(RatedSeasonsResponseMock);
  }),
  http.get('http://localhost/users/me/ratings/episodes', () => {
    return HttpResponse.json(RatedEpisodesResponseMock);
  }),
  // Before the movies and shows globs below, which would answer it too.
  http.get(USER_FAVORITES_URL, ({ params }) => {
    const favorites = FavoritedMediaResponseMock.filter(({ type }) =>
      params.type === 'all' || params.type === toListTypeSegment(type)
    );

    return HttpResponse.json(favorites, { headers: pageHeaders() });
  }),
  http.get('http://localhost/users/me/favorites/movies*', () => {
    return HttpResponse.json(FavoritedMoviesResponseMock);
  }),
  http.get('http://localhost/users/me/favorites/shows*', () => {
    return HttpResponse.json(FavoritedShowsResponseMock);
  }),
  http.get(
    HISTORY_URL,
    () =>
      HttpResponse.json(ActivityHistoryResponseMock, {
        headers: pageHeaders(),
      }),
  ),
  http.get(HISTORY_SHOWS_URL, () => {
    return HttpResponse.json(ShowActivityHistoryResponseMock, {
      headers: pageHeaders(),
    });
  }),
  http.get(HISTORY_MOVIES_URL, () => {
    return HttpResponse.json(MovieActivityHistoryResponseMock, {
      headers: pageHeaders(),
    });
  }),
  http.get(HISTORY_EPISODES_URL, () => {
    return HttpResponse.json(EpisodeActivityHistoryResponseMock);
  }),
  // Before the broad lists handler below, which would answer both too.
  http.get(
    COLLABORATIONS_URL,
    () => HttpResponse.json(CollaborationListsResponseMock),
  ),
  ...[listItemsUrl(':id'), SHARED_ITEMS_URL].flatMap((url) => [
    http.get(
      `${url}*`,
      () =>
        HttpResponse.json(ListItemIdsResponseMock, {
          headers: pageHeaders(),
        }),
    ),
    http.post(url, () => new HttpResponse(null, { status: 201 })),
    http.post(`${url}/remove`, () => new HttpResponse(null, { status: 200 })),
  ]),
  http.get(
    LISTS_URL,
    () =>
      HttpResponse.json(PersonalListsResponseMock, {
        headers: pageHeaders(),
      }),
  ),
  http.get(
    LIKED_LISTS_URL,
    () =>
      HttpResponse.json(LikedListsResponseMock, {
        headers: pageHeaders(),
      }),
  ),
  http.get(
    OWN_COMMENT_REACTIONS_URL,
    () => HttpResponse.json([], { headers: pageHeaders() }),
  ),
  http.get(
    FOREIGN_LIST_URL,
    () => HttpResponse.json(ForeignListSummaryResponseMock),
  ),
  // A progress link names the List by its numeric id.
  http.get(
    FOREIGN_LIST_ID_URL,
    () => HttpResponse.json(ForeignListSummaryResponseMock),
  ),
  // Trakt answers a private List's summary so, to its collaborators too.
  http.get(
    `http://localhost/users/${SHARED_LIST.user}/lists/:id`,
    noContent,
  ),
  http.get(FOREIGN_LIST_ITEMS_URL, ({ request }) => {
    const page = Number(new URL(request.url).searchParams.get('page') ?? 1);
    const headers = pageHeaders({
      page,
      pageCount: 2,
      itemCount: ForeignListSummaryResponseMock.item_count,
    });

    return HttpResponse.json(page > 1 ? [] : ForeignListItemsResponseMock, {
      headers,
    });
  }),
  http.get(
    `http://localhost/users/${UserProfileHarryMappedMock.slug}/lists/${PERSONAL_MEDIA_LIST.slug}/items/movie,show*`,
    () => {
      return HttpResponse.json([
        ...ListedShowsResponseMock,
        ...ListedMoviesResponseMock,
      ]);
    },
  ),
  http.get(
    `http://localhost/users/${UserProfileHarryMappedMock.slug}/lists/${
      assertDefined(HereticListsMappedMock.at(0)).slug
    }/items/movie*`,
    () => {
      return HttpResponse.json(ListedMoviesResponseMock);
    },
  ),
];
