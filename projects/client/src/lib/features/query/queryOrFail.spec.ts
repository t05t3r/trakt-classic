import { movieSummaryQuery } from '$lib/requests/queries/movies/movieSummaryQuery.ts';
import { HERETIC_SUMMARY_URL } from '$mocks/data/movies/HERETIC_SUMMARY_URL.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { server } from '$mocks/server.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { createQueryClient } from './createQueryClient.ts';
import { queryOrFail } from './queryOrFail.ts';

describe('queryOrFail', () => {
  it('should resolve to null for an answer with no body', async () => {
    server.use(
      http.get(
        HERETIC_SUMMARY_URL,
        () => new HttpResponse(null, { status: 204 }),
      ),
    );

    expect(
      await queryOrFail({
        queryClient: createQueryClient(),
        query: movieSummaryQuery({ slug: MovieHereticMappedMock.slug }),
      }),
    ).toBeNull();
  });
});
