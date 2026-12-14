import { UserRatedMappedMock } from '$mocks/data/users/mapped/UserRatedMappedMock.ts';
import { RATED_SEASONS_URL } from '$mocks/data/users/RATED_SEASONS_URL.ts';
import { createTestBedQuery } from '$test/beds/query/createTestBedQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';
import { readFetchedResult } from '$test/beds/query/readFetchedResult.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { rateLimited } from '$test/beds/request/rateLimited.ts';
import { HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { currentUserRatingsQuery } from './currentUserRatingsQuery.ts';

const readSettled = () => readFetchedData(currentUserRatingsQuery());

describe('currentUserRatingsQuery', () => {
  it('should read the ratings of every type', async () => {
    const result = await readSettled();

    expect(result).toEqual(UserRatedMappedMock);
  });

  it('should fail when only the seasons request fails', async () => {
    failOnce(RATED_SEASONS_URL);

    const result = await readSettled();

    expect(result).toBeUndefined();
  });

  it('should retry the seasons request after a server error', async () => {
    failOnce(
      RATED_SEASONS_URL,
      () => new HttpResponse(null, { status: 503 }),
    );

    const result = await readSettled();

    expect(result).toEqual(UserRatedMappedMock);
  });

  it('should fail with the 429 of a rate-limited seasons request', async () => {
    failOnce(RATED_SEASONS_URL, rateLimited());

    const result = await readFetchedResult(() =>
      createTestBedQuery(currentUserRatingsQuery())
    );

    expect(result.error).toMatchObject({
      detail: { status: 429 },
    });
  });
});
