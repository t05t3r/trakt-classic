import type { PersonCredits } from '#lib/requests/models/PersonCredits.ts';
import type { ShowEntry } from '#lib/requests/models/ShowEntry.ts';

const SKIP_INTRO: ShowEntry = {
  id: 318054,
  imdbId: 'tt24069096',
  tmdbId: 318422,
  key: 'show-318054',
  slug: 'skip-intro-2026',
  type: 'show',
  title: 'Skip Intro',
  runtime: 35,
  year: 2026,
  tagline: '',
  poster: {
    url: {
      medium: '/img/shows/318054/medium/poster.webp',
      thumb: '/img/shows/318054/thumb/poster.webp',
      full: '/img/shows/318054/full/poster.webp',
    },
  },
  cover: {
    url: {
      medium: '/img/shows/318054/medium/fanart.webp',
      thumb: '/img/shows/318054/thumb/fanart.webp',
      full: '/img/shows/318054/full/fanart.webp',
    },
  },
  thumb: { url: '/img/shows/318054/thumb/fanart.webp' },
  genres: ['talk-show'],
  status: 'returning series',
  overview: '',
  airDate: new Date('2026-01-26T05:00:00.000Z'),
  releaseDate: new Date('2026-01-26T05:00:00.000Z'),
  effectiveReleaseDate: new Date('2026-01-26T05:00:00.000Z'),
  votes: 3,
  postCredits: [],
  rating: 0.7667,
  episode: { count: 25 },
  totalRuntime: 923,
  network: 'YouTube',
};

const THIRTY_ROCK: ShowEntry = {
  id: 4584,
  imdbId: 'tt0496424',
  tmdbId: 4608,
  key: 'show-4584',
  slug: '30-rock',
  type: 'show',
  title: '30 Rock',
  runtime: 22,
  year: 2006,
  tagline: '',
  poster: {
    url: {
      medium: '/img/shows/4584/medium/poster.webp',
      thumb: '/img/shows/4584/thumb/poster.webp',
      full: '/img/shows/4584/full/poster.webp',
    },
  },
  cover: {
    url: {
      medium: '/img/shows/4584/medium/fanart.webp',
      thumb: '/img/shows/4584/thumb/fanart.webp',
      full: '/img/shows/4584/full/fanart.webp',
    },
  },
  thumb: { url: '/img/shows/4584/thumb/fanart.webp' },
  genres: ['comedy'],
  status: 'ended',
  overview: '',
  airDate: new Date('2006-10-12T00:00:00.000Z'),
  releaseDate: new Date('2006-10-12T00:00:00.000Z'),
  effectiveReleaseDate: new Date('2006-10-12T00:00:00.000Z'),
  votes: 6619,
  postCredits: [],
  rating: 0.8092,
  episode: { count: 138 },
  totalRuntime: 2920,
  network: 'NBC',
};

const PUSH_NEVADA: ShowEntry = {
  id: 2935,
  imdbId: 'tt0315701',
  tmdbId: 2955,
  key: 'show-2935',
  slug: 'push-nevada',
  type: 'show',
  title: 'Push, Nevada',
  runtime: 44,
  year: 2002,
  tagline: '',
  poster: {
    url: {
      medium: '/img/shows/2935/medium/poster.webp',
      thumb: '/img/shows/2935/thumb/poster.webp',
      full: '/img/shows/2935/full/poster.webp',
    },
  },
  cover: {
    url: {
      medium: '/img/shows/2935/medium/fanart.webp',
      thumb: '/img/shows/2935/thumb/fanart.webp',
      full: '/img/shows/2935/full/fanart.webp',
    },
  },
  thumb: { url: '/img/shows/2935/thumb/fanart.webp' },
  genres: ['mystery'],
  status: 'canceled',
  overview: '',
  airDate: new Date('2002-09-18T01:00:00.000Z'),
  releaseDate: new Date('2002-09-18T01:00:00.000Z'),
  effectiveReleaseDate: new Date('2002-09-18T01:00:00.000Z'),
  votes: 7,
  postCredits: [],
  rating: 0.3857,
  episode: { count: 7 },
  totalRuntime: 308,
  network: 'ABC',
};

export const MattDamonShowCreditsMappedMock: PersonCredits = {
  cast: [
    {
      key: SKIP_INTRO.key,
      media: SKIP_INTRO,
      characters: ['Self - Guest'],
      jobs: [],
      episodeCount: 1,
    },
    {
      key: THIRTY_ROCK.key,
      media: THIRTY_ROCK,
      characters: ['Carol Burnett'],
      jobs: [],
      episodeCount: 4,
    },
  ],
  crew: {
    production: [
      {
        key: PUSH_NEVADA.key,
        media: PUSH_NEVADA,
        characters: [],
        jobs: ['Executive Producer'],
      },
    ],
    'created by': [
      {
        key: PUSH_NEVADA.key,
        media: PUSH_NEVADA,
        characters: [],
        jobs: ['Creator'],
      },
    ],
  },
};
