import { showSummaryQuery } from '$lib/requests/queries/shows/showSummaryQuery.ts';
import { SILO_SUMMARY_URL } from '$mocks/data/shows/SILO_SUMMARY_URL.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { server } from '$mocks/server.ts';
import { http, type HttpResponseResolver } from 'msw';
import { httpErrorStatus } from '$test/beds/request/httpErrorStatus.ts';
import { mockLoadEvent } from '$test/beds/request/mockLoadEvent.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { describe, expect, it } from 'vitest';
import { load, ssr } from './+page.ts';

const SLUG = ShowSiloMappedMock.slug;

const runLoad = () =>
  mockLoadEvent({
    load,
    params: { slug: SLUG },
  }).run();

const serveSummary = (answer: HttpResponseResolver) =>
  server.use(http.get(SILO_SUMMARY_URL, answer));

describe('load: show summary', () => {
  it('should not render on the server', () => {
    expect(ssr).toBe(false);
  });

  it('should leave the summary in the query cache for the page', async () => {
    const queryClient = await runLoad();

    expect(queryClient.getQueryData(showSummaryQuery({ slug: SLUG }).queryKey))
      .toEqual(ShowSiloMappedMock);
  });

  it('should raise a 404 for a slug the API does not know', async () => {
    serveSummary(notFound);

    expect(await httpErrorStatus(runLoad)).toBe(404);
  });
});
