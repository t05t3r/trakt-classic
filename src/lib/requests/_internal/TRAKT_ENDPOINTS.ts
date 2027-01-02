import type { traktContract } from '@trakt/api';

// The SDK's contract, each endpoint cut down to its method and path.
type EndpointTable<TContract> = {
  readonly [K in keyof TContract]?: TContract[K] extends {
    method: infer TMethod extends string;
    path: infer TPath extends string;
  } ? `${TMethod} ${TPath}`
    : EndpointTable<TContract[K]>;
};

export const TRAKT_ENDPOINTS = {
  calendars: {
    shows: 'GET /calendars/:target/shows/:start_date/:days',
    newShows: 'GET /calendars/:target/shows/new/:start_date/:days',
    seasonPremieres: 'GET /calendars/:target/shows/premieres/:start_date/:days',
    finales: 'GET /calendars/:target/shows/finales/:start_date/:days',
    movies: 'GET /calendars/:target/movies/:start_date/:days',
    streaming: 'GET /calendars/:target/streaming/:start_date/:days',
    dvdReleases: 'GET /calendars/:target/dvd/:start_date/:days',
    media: 'GET /calendars/:target/media/:start_date/:days',
  },
  users: {
    settings: 'GET /users/settings',
    reactions: {
      comments: 'GET /users/reactions/comments',
    },
    likes: 'GET /users/:id/likes/:type',
    stats: 'GET /users/:id/stats',
    watched: {
      minimal: {
        movies: 'GET /users/:id/watched/movies',
        shows: 'GET /users/:id/watched/shows',
      },
    },
    history: {
      all: 'GET /users/:id/history/',
      movies: 'GET /users/:id/history/movies',
      shows: 'GET /users/:id/history/shows',
      episodes: 'GET /users/:id/history/episodes',
      movie: 'GET /users/:id/history/movies/:item_id',
      show: 'GET /users/:id/history/shows/:item_id',
      episode: 'GET /users/:id/history/episodes/:item_id',
      typedItem: 'GET /users/:id/history/:type/:item_id',
    },
    watchlist: {
      typedSorted: 'GET /users/:id/watchlist/:type/:sort_by/:sort_how',
    },
    ratings: {
      movies: 'GET /users/:id/ratings/movies',
      shows: 'GET /users/:id/ratings/shows',
      episodes: 'GET /users/:id/ratings/episodes',
      typedRating: 'GET /users/:id/ratings/:type/:rating',
    },
    favorites: {
      movies: 'GET /users/:id/favorites/movies/:sort',
      shows: 'GET /users/:id/favorites/shows/:sort',
      typedSorted: 'GET /users/:id/favorites/:type/:sort_by/:sort_how',
    },
    lists: {
      personal: 'GET /users/:id/lists',
      collaborations: 'GET /users/:id/lists/collaborations',
      list: {
        summary: 'GET /users/:id/lists/:list_id/',
        items: {
          all: 'GET /users/:id/lists/:list_id/items/movie,show,season,episode',
          typedSorted:
            'GET /users/:id/lists/:list_id/items/:type/:sort_by/:sort_how',
        },
        add: 'POST /users/:id/lists/:list_id/items',
        remove: 'POST /users/:id/lists/:list_id/items/remove',
      },
    },
    hidden: {
      add: 'POST /users/hidden/:section',
      getBySection: 'GET /users/hidden/:section',
      dropped: 'GET /users/hidden/dropped',
      remove: {
        section: 'POST /users/hidden/:section/remove',
      },
    },
  },
  sync: {
    history: {
      add: 'POST /sync/history',
      remove: 'POST /sync/history/remove',
    },
    progress: {
      upNext: {
        standard: 'GET /sync/progress/up_next',
      },
      watched: 'GET /sync/progress/watched',
    },
    watchlist: {
      get: 'GET /sync/watchlist/:type/:sort_by/:sort_how',
      add: 'POST /sync/watchlist',
      remove: 'POST /sync/watchlist/remove',
    },
    ratings: {
      add: 'POST /sync/ratings',
      remove: 'POST /sync/ratings/remove',
    },
    favorites: {
      add: 'POST /sync/favorites',
      remove: 'POST /sync/favorites/remove',
    },
  },
  recommendations: {
    movies: {
      hide: 'DELETE /recommendations/movies/:id',
    },
    shows: {
      hide: 'DELETE /recommendations/shows/:id',
    },
  },
  movies: {
    summary: 'GET /movies/:id',
    ratings: 'GET /movies/:id/ratings',
    stats: 'GET /movies/:id/stats',
    releases: 'GET /movies/:id/releases/:country',
    related: 'GET /movies/:id/related',
    studios: 'GET /movies/:id/studios',
    people: 'GET /movies/:id/people',
    lists: 'GET /movies/:id/lists/:type/:sort',
    trending: 'GET /movies/trending',
    watched: 'GET /movies/watched/:period',
    favorited: 'GET /movies/favorited/:period',
    boxoffice: 'GET /movies/boxoffice',
    anticipated: 'GET /movies/anticipated',
    popular: 'GET /movies/popular',
  },
  shows: {
    summary: 'GET /shows/:id',
    ratings: 'GET /shows/:id/ratings',
    stats: 'GET /shows/:id/stats',
    progress: {
      watched: 'GET /shows/:id/progress/watched',
    },
    related: 'GET /shows/:id/related',
    lastEpisode: 'GET /shows/:id/last_episode',
    studios: 'GET /shows/:id/studios',
    seasons: 'GET /shows/:id/seasons',
    season: {
      info: 'GET /shows/:id/seasons/:season/info',
      episodes: 'GET /shows/:id/seasons/:season',
      lists: 'GET /shows/:id/seasons/:season/lists/:type/:sort',
      stats: 'GET /shows/:id/seasons/:season/stats',
    },
    lists: 'GET /shows/:id/lists/:type/:sort',
    episode: {
      summary: 'GET /shows/:id/seasons/:season/episodes/:episode',
      stats: 'GET /shows/:id/seasons/:season/episodes/:episode/stats',
      ratings: 'GET /shows/:id/seasons/:season/episodes/:episode/ratings',
      lists:
        'GET /shows/:id/seasons/:season/episodes/:episode/lists/:type/:sort',
    },
    trending: 'GET /shows/trending',
    watched: 'GET /shows/watched/:period',
    favorited: 'GET /shows/favorited/:period',
    anticipated: 'GET /shows/anticipated',
    popular: 'GET /shows/popular',
  },
  search: {
    query: 'GET /search/:type',
    trending: 'GET /search/recent_by_id/global/:type',
  },
  people: {
    summary: 'GET /people/:id/',
    movies: 'GET /people/:id/movies',
    shows: 'GET /people/:id/shows',
  },
  lists: {
    popularByType: 'GET /lists/popular/:type',
    summary: 'GET /lists/:id',
    items: {
      typedSorted: 'GET /lists/:id/items/:type/:sort_by/:sort_how',
    },
    like: 'POST /lists/:id/like',
    unlike: 'DELETE /lists/:id/like',
  },
  comments: {
    item: 'GET /comments/:id/item',
    report: 'POST /comments/:id/report',
    reply: 'POST /comments/:id/replies',
    edit: 'PUT /comments/:id/',
    delete: 'DELETE /comments/:id/',
    reactions: {
      add: 'POST /comments/:id/reactions/:reaction_type',
      remove: 'DELETE /comments/:id/reactions/:reaction_type',
    },
    post: 'POST /comments/',
  },
} as const satisfies EndpointTable<typeof traktContract>;
