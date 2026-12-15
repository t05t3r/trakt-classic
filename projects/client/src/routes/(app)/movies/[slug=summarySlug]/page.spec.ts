import { movieSummaryQuery } from '$lib/requests/queries/movies/movieSummaryQuery.ts';
import { HERETIC_SUMMARY_URL } from '$mocks/data/movies/HERETIC_SUMMARY_URL.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { server } from '$mocks/server.ts';
import { http, type HttpResponseResolver } from 'msw';
import { httpErrorStatus } from '$test/beds/request/httpErrorStatus.ts';
import { mockLoadEvent } from '$test/beds/request/mockLoadEvent.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { describe, expect, it } from 'vitest';
import { load, ssr } from './+page.ts';

const SLUG = MovieHereticMappedMock.slug;

const runLoad = () =>
  mockLoadEvent({
    load,
    params: { slug: SLUG },
  }).run();

const serveSummary = (answer: HttpResponseResolver) =>
  server.use(http.get(HERETIC_SUMMARY_URL, answer));

describe('load: movie summary', () => {
  it('should not render on the server', () => {
    expect(ssr).toBe(false);
  });

  it('should leave the summary in the query cache for the page', async () => {
    const queryClient = await runLoad();

    expect(queryClient.getQueryData(movieSummaryQuery({ slug: SLUG }).queryKey))
      .toEqual(MovieHereticMappedMock);
  });

  it('should raise a 404 for a slug the API does not know', async () => {
    serveSummary(notFound);

    expect(await httpErrorStatus(runLoad)).toBe(404);
  });
});
