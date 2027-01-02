import { THE_ODYSSEY_RESPONSE } from '#mocks/data/people/THE_ODYSSEY_RESPONSE.ts';
import type { PeopleMovieCreditsResponse } from '@trakt/api';

export const MickeyShilowichMovieCreditsResponseMock: PeopleMovieCreditsResponse = {
  cast: [
    {
      character: 'Infant Telemachus',
      characters: ['Infant Telemachus'],
      movie: THE_ODYSSEY_RESPONSE,
    },
  ],
  crew: {},
};
