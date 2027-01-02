import type { PeopleShowCreditsResponse, ShowResponse } from '@trakt/api';

const SKIP_INTRO: ShowResponse = {
  title: 'Skip Intro',
  year: 2026,
  ids: {
    trakt: 318054,
    slug: 'skip-intro-2026',
    imdb: 'tt24069096',
    tmdb: 318422,
  },
  first_aired: '2026-01-26T05:00:00.000Z',
  aired_episodes: 25,
  total_runtime: 923,
  network: 'YouTube',
  runtime: 35,
  status: 'returning series',
  rating: 7.666669845581055,
  votes: 3,
  genres: ['talk-show'],
  images: {
    fanart: ['media.trakt.tv/shows/318054/medium/fanart.webp'],
    poster: ['media.trakt.tv/shows/318054/medium/poster.webp'],
    logo: [],
    clearart: [],
    banner: [],
    thumb: [],
  },
};

const THIRTY_ROCK: ShowResponse = {
  title: '30 Rock',
  year: 2006,
  ids: { trakt: 4584, slug: '30-rock', imdb: 'tt0496424', tmdb: 4608 },
  first_aired: '2006-10-12T00:00:00.000Z',
  aired_episodes: 138,
  total_runtime: 2920,
  network: 'NBC',
  runtime: 22,
  status: 'ended',
  rating: 8.091854095458984,
  votes: 6619,
  genres: ['comedy'],
  images: {
    fanart: ['media.trakt.tv/shows/4584/medium/fanart.webp'],
    poster: ['media.trakt.tv/shows/4584/medium/poster.webp'],
    logo: [],
    clearart: [],
    banner: [],
    thumb: [],
  },
};

const PUSH_NEVADA: ShowResponse = {
  title: 'Push, Nevada',
  year: 2002,
  ids: { trakt: 2935, slug: 'push-nevada', imdb: 'tt0315701', tmdb: 2955 },
  first_aired: '2002-09-18T01:00:00.000Z',
  aired_episodes: 7,
  total_runtime: 308,
  network: 'ABC',
  runtime: 44,
  status: 'canceled',
  rating: 3.857140064239502,
  votes: 7,
  genres: ['mystery'],
  images: {
    fanart: ['media.trakt.tv/shows/2935/medium/fanart.webp'],
    poster: ['media.trakt.tv/shows/2935/medium/poster.webp'],
    logo: [],
    clearart: [],
    banner: [],
    thumb: [],
  },
};

export const MattDamonShowCreditsResponseMock: PeopleShowCreditsResponse = {
  cast: [
    {
      character: 'Self - Guest',
      characters: ['Self - Guest'],
      episode_count: 1,
      series_regular: false,
      show: SKIP_INTRO,
    },
    {
      character: 'Carol Burnett',
      characters: ['Carol Burnett'],
      episode_count: 4,
      series_regular: false,
      show: THIRTY_ROCK,
    },
  ],
  crew: {
    production: [
      {
        job: 'Executive Producer',
        jobs: ['Executive Producer'],
        show: PUSH_NEVADA,
      },
    ],
    'created by': [{ job: 'Creator', jobs: ['Creator'], show: PUSH_NEVADA }],
  },
};
