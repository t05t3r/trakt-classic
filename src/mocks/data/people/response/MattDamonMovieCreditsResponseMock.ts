import { THE_ODYSSEY_RESPONSE } from '#mocks/data/people/THE_ODYSSEY_RESPONSE.ts';
import type { MovieResponse, PeopleMovieCreditsResponse } from '@trakt/api';

const MAKING_OF: MovieResponse = {
  title: 'The Story of Our Time: The Making of Oppenheimer',
  year: 2023,
  ids: {
    trakt: 1410079,
    slug: 'the-story-of-our-time-the-making-of-oppenheimer',
    imdb: 'tt30700968',
    tmdb: 1811080,
  },
  released: '2023-11-21',
  runtime: 72,
  status: 'released',
  rating: 7.333333492279053,
  votes: 3,
  genres: ['documentary'],
  images: {
    fanart: [],
    poster: ['media.trakt.tv/movies/1410079/medium/poster.webp'],
    logo: [],
    clearart: [],
    banner: [],
    thumb: [],
  },
};

const PROMISED_LAND: MovieResponse = {
  title: 'Promised Land',
  year: 2012,
  ids: {
    trakt: 90544,
    slug: 'promised-land-2012',
    imdb: 'tt2091473',
    tmdb: 133694,
  },
  released: '2012-12-28',
  runtime: 106,
  status: 'released',
  rating: 6.593062877655029,
  votes: 1182,
  genres: ['drama'],
  images: {
    fanart: ['media.trakt.tv/movies/90544/medium/fanart.webp'],
    poster: ['media.trakt.tv/movies/90544/medium/poster.webp'],
    logo: [],
    clearart: [],
    banner: [],
    thumb: [],
  },
};

const OCEANS_FOURTEEN: MovieResponse = {
  title: "Ocean's Fourteen",
  year: null,
  ids: {
    trakt: 1163232,
    slug: 'ocean-s-fourteen',
    imdb: 'tt33342644',
    tmdb: 1422045,
  },
  released: null,
  runtime: null,
  status: 'planned',
  rating: 0,
  votes: 0,
  genres: ['crime', 'thriller'],
  images: {
    fanart: [],
    poster: ['media.trakt.tv/movies/1163232/medium/poster.webp'],
    logo: [],
    clearart: [],
    banner: [],
    thumb: [],
  },
};

const GONE_BABY_GONE: MovieResponse = {
  title: 'Gone Baby Gone',
  year: 2007,
  ids: {
    trakt: 2786,
    slug: 'gone-baby-gone-2007',
    imdb: 'tt0452623',
    tmdb: 4771,
  },
  released: '2007-10-19',
  runtime: 113,
  status: 'released',
  rating: 7.555014610290527,
  votes: 8598,
  genres: ['crime', 'drama', 'mystery'],
  images: {
    fanart: ['media.trakt.tv/movies/2786/medium/fanart.webp'],
    poster: ['media.trakt.tv/movies/2786/medium/poster.webp'],
    logo: [],
    clearart: [],
    banner: [],
    thumb: [],
  },
};

export const MattDamonMovieCreditsResponseMock: PeopleMovieCreditsResponse = {
  cast: [
    {
      character: 'Odysseus',
      characters: ['Odysseus'],
      movie: THE_ODYSSEY_RESPONSE,
    },
    { character: '', characters: [], movie: MAKING_OF },
    {
      character: 'Steve Butler',
      characters: ['Steve Butler'],
      movie: PROMISED_LAND,
    },
    {
      character: 'Linus Caldwell',
      characters: ['Linus Caldwell'],
      movie: OCEANS_FOURTEEN,
    },
  ],
  crew: {
    production: [{ job: 'Producer', jobs: ['Producer'], movie: PROMISED_LAND }],
    writing: [{ job: 'Writer', jobs: ['Writer'], movie: PROMISED_LAND }],
    crew: [{ job: 'Thanks', jobs: ['Thanks'], movie: GONE_BABY_GONE }],
  },
};
