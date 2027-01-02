import { MickeyShilowichResponseMock } from '$mocks/data/people/response/MickeyShilowichResponseMock.ts';
import type { PersonResponse } from '@trakt/api';

// An invented person, with no credits.
export const JaneDoeResponseMock: PersonResponse = {
  ...MickeyShilowichResponseMock,
  ids: { slug: 'jane-doe', trakt: 1, imdb: null, tmdb: null },
  name: 'Jane Doe',
};
