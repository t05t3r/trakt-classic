import { THE_ODYSSEY_RESPONSE } from '#mocks/data/people/THE_ODYSSEY_RESPONSE.ts';
import type { MovieResponse, PeopleMovieCreditsResponse } from '@trakt/api';

const THE_LIVING_SEA: MovieResponse = {
  title: 'The Living Sea',
  year: 1995,
  ids: {
    trakt: 10842,
    slug: 'the-living-sea-1995',
    imdb: 'tt0113676',
    tmdb: 17704,
  },
  released: '1995-02-01',
  runtime: 39,
  status: 'released',
  rating: 7.119999885559082,
  votes: 50,
  genres: ['documentary'],
  images: {
    fanart: ['media.trakt.tv/movies/10842/medium/fanart.webp'],
    poster: ['media.trakt.tv/movies/10842/medium/poster.webp'],
    logo: [],
    clearart: [],
    banner: [],
    thumb: [],
  },
};

const TITANICA: MovieResponse = {
  title: 'Titanica',
  year: 1992,
  ids: { trakt: 31409, slug: 'titanica-1992', imdb: 'tt0105601', tmdb: 45929 },
  released: '1992-10-12',
  runtime: 95,
  status: 'released',
  rating: 6.384620189666748,
  votes: 13,
  genres: ['documentary'],
  images: {
    fanart: ['media.trakt.tv/movies/31409/medium/fanart.webp'],
    poster: ['media.trakt.tv/movies/31409/medium/poster.webp'],
    logo: [],
    clearart: [],
    banner: [],
    thumb: [],
  },
};

export const DavidKeighleyMovieCreditsResponseMock: PeopleMovieCreditsResponse = {
  cast: [],
  crew: {
    camera: [{ job: 'Other', jobs: ['Other'], movie: THE_ODYSSEY_RESPONSE }],
    crew: [
      {
        job: 'In Memory Of',
        jobs: ['In Memory Of'],
        movie: THE_ODYSSEY_RESPONSE,
      },
    ],
    production: [
      {
        job: 'Producer',
        jobs: ['Producer'],
        movie: THE_LIVING_SEA,
      },
      {
        job: 'Executive Producer',
        jobs: ['Executive Producer'],
        movie: TITANICA,
      },
    ],
  },
};
