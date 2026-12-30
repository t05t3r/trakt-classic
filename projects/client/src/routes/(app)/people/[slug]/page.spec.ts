import { personSummaryQuery } from '$lib/requests/queries/people/personSummaryQuery.ts';
import { MATT_DAMON_SUMMARY_URL } from '$mocks/data/people/MATT_DAMON_SUMMARY_URL.ts';
import { MattDamonMappedMock } from '$mocks/data/people/mapped/MattDamonMappedMock.ts';
import { server } from '$mocks/server.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { httpErrorStatus } from '$test/beds/request/httpErrorStatus.ts';
import { mockLoadEvent } from '$test/beds/request/mockLoadEvent.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';
import { load, ssr } from './+page.ts';

const SLUG = MattDamonMappedMock.slug;

const runLoad = () => mockLoadEvent({ load, params: { slug: SLUG } }).run();

describe('load: person summary', () => {
  it('should not render on the server', () => {
    expect(ssr).toBe(false);
  });

  it('should leave the summary in the query cache for the page', async () => {
    const queryClient = await runLoad();

    expect(
      queryClient.getQueryData(personSummaryQuery({ slug: SLUG }).queryKey),
    )
      .toEqual(MattDamonMappedMock);
  });

  it('should wait for no other read of the person', async () => {
    expect(await captureRequests(runLoad)).toEqual([
      'GET /people/matt-damon/',
    ]);
  });

  it('should raise a 404 for a slug the API does not know', async () => {
    server.use(http.get(MATT_DAMON_SUMMARY_URL, notFound));

    expect(await httpErrorStatus(runLoad)).toBe(404);
  });
});
