import { MATT_DAMON_MOVIE_CREDITS_URL } from '$mocks/data/people/MATT_DAMON_MOVIE_CREDITS_URL.ts';
import { MattDamonMovieCreditsMappedMock } from '$mocks/data/people/mapped/MattDamonMovieCreditsMappedMock.ts';
import { MattDamonMovieCreditsResponseMock } from '$mocks/data/people/response/MattDamonMovieCreditsResponseMock.ts';
import { THE_ODYSSEY_RESPONSE } from '$mocks/data/people/THE_ODYSSEY_RESPONSE.ts';
import { describePersonCreditsQuery } from '$test/beds/query/describePersonCreditsQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { describe, expect, it } from 'vitest';
import { personMovieCreditsQuery } from './personMovieCreditsQuery.ts';

const readCredits = (slug = 'matt-damon') =>
  readFetchedData(personMovieCreditsQuery({ slug }));

describePersonCreditsQuery({
  name: 'personMovieCreditsQuery',
  subject: 'the movie credits of Matt Damon',
  query: () => personMovieCreditsQuery({ slug: 'matt-damon' }),
  url: MATT_DAMON_MOVIE_CREDITS_URL,
  response: MattDamonMovieCreditsResponseMock,
  mapped: MattDamonMovieCreditsMappedMock,
});

describe('personMovieCreditsQuery', () => {
  it('should read no credits for a person with none', async () => {
    expect(await readCredits('jane-doe')).toEqual({
      cast: [],
      crew: {},
    });
  });

  it('should give a movie listed twice in the cast one credit with every character', async () => {
    recordSearches(MATT_DAMON_MOVIE_CREDITS_URL, {
      cast: [
        ...(MattDamonMovieCreditsResponseMock.cast ?? []),
        {
          character: 'Odysseus, Beggar',
          characters: ['Odysseus', 'Beggar'],
          movie: THE_ODYSSEY_RESPONSE,
        },
      ],
    });

    const credits = await readCredits();

    expect(credits?.cast.map(({ key, characters }) => ({ key, characters })))
      .toEqual([
        { key: 'movie-1117351', characters: ['Odysseus', 'Beggar'] },
        { key: 'movie-1410079', characters: [] },
        { key: 'movie-90544', characters: ['Steve Butler'] },
        { key: 'movie-1163232', characters: ['Linus Caldwell'] },
      ]);
  });

  it('should keep a department the API schema lacks', async () => {
    const stunts = MattDamonMovieCreditsResponseMock.crew?.production ?? [];
    recordSearches(MATT_DAMON_MOVIE_CREDITS_URL, {
      cast: [],
      crew: { stunts },
    });

    expect(await readCredits()).toEqual({
      cast: [],
      crew: { stunts: MattDamonMovieCreditsMappedMock.crew.production },
    });
  });
});
