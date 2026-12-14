import { ShowSiloRatingsResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloRatingsResponseMock.ts';
import type { RatingsResponse } from '@trakt/api';

const SHOW = ShowSiloRatingsResponseMock;

export const EpisodeSiloRatingsResponseMock: RatingsResponse = {
  ...SHOW,
  'tmdb': {
    ...SHOW.tmdb,
    'link': 'https://www.themoviedb.org/tv/125988/season/1/episode/1',
  },
  'imdb': { ...SHOW.imdb, 'link': 'https://www.imdb.com/title/tt14693272' },
  'metascore': {
    ...SHOW.metascore,
    'link': 'https://www.imdb.com/title/tt14693272/criticreviews',
  },
  'rotten_tomatoes': { ...SHOW.rotten_tomatoes, 'link': null },
};
