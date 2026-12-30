import { time } from '$lib/utils/timing/time.ts';
import { MATT_DAMON_KNOWN_FOR_URL } from '$mocks/data/people/MATT_DAMON_KNOWN_FOR_URL.ts';
import { createTestBedQuery } from '$test/beds/query/createTestBedQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';
import { readFetchedResult } from '$test/beds/query/readFetchedResult.ts';
import { server } from '$mocks/server.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { noContent } from '$test/beds/request/noContent.ts';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';
import { personKnownForQuery } from './personKnownForQuery.ts';

const query = () => personKnownForQuery({ slug: 'matt-damon' });

describe('personKnownForQuery', () => {
  it('should query the keys of the titles Matt Damon is known for', async () => {
    expect(await readFetchedData(query())).toEqual([
      'movie-2786',
      'movie-90544',
      'movie-1117351',
      'show-2935',
    ]);
  });

  it('should read null for a person known for no title', async () => {
    server.use(http.get(MATT_DAMON_KNOWN_FOR_URL, noContent));

    expect(await readFetchedData(query())).toBeNull();
  });

  it('should fail with the status of a failed response', async () => {
    failOnce(MATT_DAMON_KNOWN_FOR_URL);

    const { error } = await readFetchedResult(() =>
      createTestBedQuery(query())
    );

    expect(error).toMatchObject({ detail: { status: 404 } });
  });

  it('should keep its data fresh for 12 hours', () => {
    expect(query().staleTime).toBe(time.hours(12));
  });
});
