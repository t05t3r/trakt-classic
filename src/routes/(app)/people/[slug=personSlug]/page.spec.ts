import { personSummaryQuery } from '#lib/requests/queries/people/personSummaryQuery.ts';
import { MATT_DAMON_SUMMARY_URL } from '#mocks/data/people/MATT_DAMON_SUMMARY_URL.ts';
import { MattDamonMappedMock } from '#mocks/data/people/mapped/MattDamonMappedMock.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { mockLoadEvent } from '#test/beds/request/mockLoadEvent.ts';
import { describeSummaryRoute } from '#test/beds/summary/describeSummaryRoute.ts';
import { describe, expect, it } from 'vitest';
import { load, ssr } from './+page.ts';

describeSummaryRoute({
  name: 'load: person summary',
  load,
  ssr,
  query: personSummaryQuery,
  url: MATT_DAMON_SUMMARY_URL,
  mapped: MattDamonMappedMock,
});

describe('load: person summary', () => {
  it('should wait for no other read of the person', async () => {
    const { run } = mockLoadEvent({
      load,
      params: { slug: MattDamonMappedMock.slug },
    });

    expect(await captureRequests(run)).toEqual(['GET /people/matt-damon/']);
  });
});
