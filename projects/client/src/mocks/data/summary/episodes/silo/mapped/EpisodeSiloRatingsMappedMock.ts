import type { MediaRating } from '$lib/requests/models/MediaRating.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { ShowSiloRatingsMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloRatingsMappedMock.ts';

const SHOW = ShowSiloRatingsMappedMock;

export const EpisodeSiloRatingsMappedMock: MediaRating = {
  ...SHOW,
  'rotten': { ...assertDefined(SHOW.rotten), 'url': undefined },
  'imdb': {
    ...assertDefined(SHOW.imdb),
    'url': 'https://www.imdb.com/title/tt14693272',
  },
  'tmdb': {
    ...assertDefined(SHOW.tmdb),
    'url': 'https://www.themoviedb.org/tv/125988/season/1/episode/1',
  },
};
