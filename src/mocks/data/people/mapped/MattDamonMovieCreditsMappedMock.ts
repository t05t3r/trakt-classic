import { PLACEHOLDERS } from '#lib/features/image/placeholders.ts';
import type { MovieEntry } from '#lib/requests/models/MovieEntry.ts';
import type { PersonCredits } from '#lib/requests/models/PersonCredits.ts';
import { MAX_DATE } from '#lib/utils/MAX_DATE.ts';

const THE_ODYSSEY: MovieEntry = {
  id: 1117351,
  imdbId: 'tt33764258',
  tmdbId: 1368337,
  key: 'movie-1117351',
  slug: 'the-odyssey-2026',
  type: 'movie',
  title: 'The Odyssey',
  runtime: 173,
  year: 2026,
  tagline: '',
  poster: {
    url: {
      medium: '/img/movies/1117351/medium/poster.webp',
      thumb: '/img/movies/1117351/thumb/poster.webp',
      full: '/img/movies/1117351/full/poster.webp',
    },
  },
  cover: {
    url: {
      medium: '/img/movies/1117351/medium/fanart.webp',
      thumb: '/img/movies/1117351/thumb/fanart.webp',
      full: '/img/movies/1117351/full/fanart.webp',
    },
  },
  thumb: { url: '/img/movies/1117351/thumb/fanart.webp' },
  genres: ['adventure', 'fantasy', 'action'],
  status: 'released',
  overview: '',
  airDate: new Date(2026, 6, 17),
  releaseDate: new Date(2026, 6, 17),
  effectiveReleaseDate: new Date(2026, 6, 17),
  votes: 42616,
  postCredits: [],
  rating: 0.8632,
};

const MAKING_OF: MovieEntry = {
  id: 1410079,
  imdbId: 'tt30700968',
  tmdbId: 1811080,
  key: 'movie-1410079',
  slug: 'the-story-of-our-time-the-making-of-oppenheimer',
  type: 'movie',
  title: 'The Story of Our Time: The Making of Oppenheimer',
  runtime: 72,
  year: 2023,
  tagline: '',
  poster: {
    url: {
      medium: '/img/movies/1410079/medium/poster.webp',
      thumb: '/img/movies/1410079/thumb/poster.webp',
      full: '/img/movies/1410079/full/poster.webp',
    },
  },
  cover: {
    url: {
      medium: PLACEHOLDERS.fanart,
      thumb: PLACEHOLDERS.fanart,
      full: PLACEHOLDERS.fanart,
    },
  },
  thumb: { url: PLACEHOLDERS.fanart },
  genres: ['documentary'],
  status: 'released',
  overview: '',
  airDate: new Date(2023, 10, 21),
  releaseDate: new Date(2023, 10, 21),
  effectiveReleaseDate: new Date(2023, 10, 21),
  votes: 3,
  postCredits: [],
  rating: 0.7333,
};

const PROMISED_LAND: MovieEntry = {
  id: 90544,
  imdbId: 'tt2091473',
  tmdbId: 133694,
  key: 'movie-90544',
  slug: 'promised-land-2012',
  type: 'movie',
  title: 'Promised Land',
  runtime: 106,
  year: 2012,
  tagline: '',
  poster: {
    url: {
      medium: '/img/movies/90544/medium/poster.webp',
      thumb: '/img/movies/90544/thumb/poster.webp',
      full: '/img/movies/90544/full/poster.webp',
    },
  },
  cover: {
    url: {
      medium: '/img/movies/90544/medium/fanart.webp',
      thumb: '/img/movies/90544/thumb/fanart.webp',
      full: '/img/movies/90544/full/fanart.webp',
    },
  },
  thumb: { url: '/img/movies/90544/thumb/fanart.webp' },
  genres: ['drama'],
  status: 'released',
  overview: '',
  airDate: new Date(2012, 11, 28),
  releaseDate: new Date(2012, 11, 28),
  effectiveReleaseDate: new Date(2012, 11, 28),
  votes: 1182,
  postCredits: [],
  rating: 0.6593,
};

const OCEANS_FOURTEEN: MovieEntry = {
  id: 1163232,
  imdbId: 'tt33342644',
  tmdbId: 1422045,
  key: 'movie-1163232',
  slug: 'ocean-s-fourteen',
  type: 'movie',
  title: "Ocean's Fourteen",
  runtime: NaN,
  year: null,
  tagline: '',
  poster: {
    url: {
      medium: '/img/movies/1163232/medium/poster.webp',
      thumb: '/img/movies/1163232/thumb/poster.webp',
      full: '/img/movies/1163232/full/poster.webp',
    },
  },
  cover: {
    url: {
      medium: PLACEHOLDERS.fanart,
      thumb: PLACEHOLDERS.fanart,
      full: PLACEHOLDERS.fanart,
    },
  },
  thumb: { url: PLACEHOLDERS.fanart },
  genres: ['crime', 'thriller'],
  status: 'planned',
  overview: '',
  airDate: new Date(MAX_DATE),
  releaseDate: new Date(MAX_DATE),
  effectiveReleaseDate: new Date(MAX_DATE),
  votes: 0,
  postCredits: [],
  rating: 0.0,
};

const GONE_BABY_GONE: MovieEntry = {
  id: 2786,
  imdbId: 'tt0452623',
  tmdbId: 4771,
  key: 'movie-2786',
  slug: 'gone-baby-gone-2007',
  type: 'movie',
  title: 'Gone Baby Gone',
  runtime: 113,
  year: 2007,
  tagline: '',
  poster: {
    url: {
      medium: '/img/movies/2786/medium/poster.webp',
      thumb: '/img/movies/2786/thumb/poster.webp',
      full: '/img/movies/2786/full/poster.webp',
    },
  },
  cover: {
    url: {
      medium: '/img/movies/2786/medium/fanart.webp',
      thumb: '/img/movies/2786/thumb/fanart.webp',
      full: '/img/movies/2786/full/fanart.webp',
    },
  },
  thumb: { url: '/img/movies/2786/thumb/fanart.webp' },
  genres: ['crime', 'drama', 'mystery'],
  status: 'released',
  overview: '',
  airDate: new Date(2007, 9, 19),
  releaseDate: new Date(2007, 9, 19),
  effectiveReleaseDate: new Date(2007, 9, 19),
  votes: 8598,
  postCredits: [],
  rating: 0.7555,
};

export const MattDamonMovieCreditsMappedMock: PersonCredits = {
  cast: [
    {
      key: THE_ODYSSEY.key,
      media: THE_ODYSSEY,
      characters: ['Odysseus'],
      jobs: [],
    },
    { key: MAKING_OF.key, media: MAKING_OF, characters: [], jobs: [] },
    {
      key: PROMISED_LAND.key,
      media: PROMISED_LAND,
      characters: ['Steve Butler'],
      jobs: [],
    },
    {
      key: OCEANS_FOURTEEN.key,
      media: OCEANS_FOURTEEN,
      characters: ['Linus Caldwell'],
      jobs: [],
    },
  ],
  crew: {
    production: [
      {
        key: PROMISED_LAND.key,
        media: PROMISED_LAND,
        characters: [],
        jobs: ['Producer'],
      },
    ],
    writing: [
      {
        key: PROMISED_LAND.key,
        media: PROMISED_LAND,
        characters: [],
        jobs: ['Writer'],
      },
    ],
    crew: [
      {
        key: GONE_BABY_GONE.key,
        media: GONE_BABY_GONE,
        characters: [],
        jobs: ['Thanks'],
      },
    ],
  },
};
