import { MATT_DAMON_SHOW_CREDITS_URL } from '$mocks/data/people/MATT_DAMON_SHOW_CREDITS_URL.ts';
import { MattDamonShowCreditsMappedMock } from '$mocks/data/people/mapped/MattDamonShowCreditsMappedMock.ts';
import { MattDamonShowCreditsResponseMock } from '$mocks/data/people/response/MattDamonShowCreditsResponseMock.ts';
import { describePersonCreditsQuery } from '$test/beds/query/describePersonCreditsQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { describe, expect, it } from 'vitest';
import { personShowCreditsQuery } from './personShowCreditsQuery.ts';

describePersonCreditsQuery({
  name: 'personShowCreditsQuery',
  subject: 'the show credits of Matt Damon, with the episodes of each role',
  query: () => personShowCreditsQuery({ slug: 'matt-damon' }),
  url: MATT_DAMON_SHOW_CREDITS_URL,
  response: MattDamonShowCreditsResponseMock,
  mapped: MattDamonShowCreditsMappedMock,
});

describe('personShowCreditsQuery', () => {
  it('should give a credit no episode count where the API counts none', async () => {
    const [credit] = MattDamonShowCreditsResponseMock.cast ?? [];
    recordSearches(MATT_DAMON_SHOW_CREDITS_URL, {
      cast: [{ ...credit, episode_count: 0 }],
      crew: {},
    });

    const credits = await readFetchedData(
      personShowCreditsQuery({ slug: 'matt-damon' }),
    );

    expect(credits?.cast).toHaveLength(1);
    expect(credits?.cast.at(0)).not.toHaveProperty('episodeCount');
  });
});
