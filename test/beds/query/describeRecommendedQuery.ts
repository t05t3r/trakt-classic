import type { CreateQueryOptions } from '#lib/features/query/QueryOptions.ts';
import type { FilterParams } from '#lib/requests/models/FilterParams.ts';
import type { LimitParams } from '#lib/requests/models/LimitParams.ts';
import { server } from '#mocks/server.ts';
import { createTestBedQuery } from '#test/beds/query/createTestBedQuery.ts';
import { describeIgnoreWatched } from '#test/beds/query/describeIgnoreWatched.ts';
import { readFetchedData } from '#test/beds/query/readFetchedData.ts';
import { runQuery } from '#test/beds/query/runQuery.ts';
import { rateLimited } from '#test/beds/request/rateLimited.ts';
import { recordSearches } from '#test/beds/request/recordSearches.ts';
import { http, HttpResponse, type JsonBodyType } from 'msw';
import { describe, expect, it } from 'vitest';

type RecommendedQueryParams = LimitParams & Pick<FilterParams, 'filter'>;

type DescribeRecommendedQueryProps<T> = {
  name: string;
  // The response's media key, and a summary payload to spread under it.
  media: { key: 'movie' | 'show'; summary: object };
  query: (params?: RecommendedQueryParams) => CreateQueryOptions<T, Error>;
  url: string;
  response: JsonBodyType;
  mapped: T;
};

const LIMIT = 12;

export function describeRecommendedQuery<T>({
  name,
  media,
  query,
  url,
  response,
  mapped,
}: DescribeRecommendedQueryProps<T>) {
  const read = (filter?: RecommendedQueryParams['filter']) =>
    readFetchedData(query({ limit: LIMIT, filter }));

  describe(name, () => {
    it(`should query recommended ${media.key}s`, async () => {
      const result = await readFetchedData(query());

      expect(result).to.deep.equal(mapped);
    });

    it('should ask for full items with images, leaving the watchlisted out', async () => {
      const searches = recordSearches(url, response);

      await read();

      const params = searches.at(-1);
      expect(params?.get('extended')).toBe('full,images');
      expect(params?.get('limit')).toBe(String(LIMIT));
      expect(params?.get('ignore_watchlisted')).toBe('true');
      expect(params?.has('ignore_collected')).toBe(false);
      expect(params?.has('ignore_watched')).toBe(false);
    });

    it('should leave the watchlisted out even when a filter keeps them', async () => {
      const searches = recordSearches(url, response);

      await read({ ignore_watchlisted: false });

      expect(searches.at(-1)?.getAll('ignore_watchlisted')).toEqual(['true']);
    });

    it.each([
      {
        name: 'the status of a failed response',
        answer: () => new HttpResponse(null, { status: 500 }),
        detail: { status: 500 },
      },
      {
        name: 'the 429 of a rate-limited response',
        answer: rateLimited(),
        detail: { status: 429 },
      },
    ])('should fail with $name', async ({ answer, detail }) => {
      server.use(http.get(url, answer));

      const result = await runQuery({
        factory: () => createTestBedQuery(query({ limit: LIMIT })),
        waitFor: (result) => result.isError,
      });

      expect(result.error).toMatchObject({ detail });
    });

    it(`should drop a genre the API schema lacks from the ${media.key} and its sources, keeping the known ones`, async () => {
      server.use(
        http.get(url, () =>
          HttpResponse.json([
            {
              [media.key]: { ...media.summary, genres: ['horror', 'tv-movie'] },
              score: 8.5,
              sources: [
                {
                  id: 1,
                  type: 'favorite',
                  stars: null,
                  [media.key]: {
                    ...media.summary,
                    genres: ['tv-movie', 'thriller'],
                  },
                },
              ],
            },
          ]),
        ),
      );

      const result = await read();

      expect(result).toEqual([
        expect.objectContaining({
          genres: ['horror'],
          sources: [
            expect.objectContaining({
              media: expect.objectContaining({ genres: ['thriller'] }),
            }),
          ],
        }),
      ]);
    });

    describeIgnoreWatched({
      url,
      response,
      read,
      keyOf: (filter) => query({ limit: LIMIT, filter }).queryKey,
    });
  });
}
