import { listSummaryQuery } from '$lib/requests/queries/lists/listSummaryQuery.ts';
import { time } from '$lib/utils/timing/time.ts';
import { LIST_PAGE_SEARCH } from '$mocks/data/lists/LIST_PAGE_SEARCH.ts';
import { OfficialListSummaryMappedMock } from '$mocks/data/lists/mapped/OfficialListSummaryMappedMock.ts';
import { OFFICIAL_LIST } from '$mocks/data/lists/OFFICIAL_LIST.ts';
import { OFFICIAL_LIST_PAGE_PATH } from '$mocks/data/lists/OFFICIAL_LIST_PAGE_PATH.ts';
import { OFFICIAL_LIST_SLUG_URL } from '$mocks/data/lists/OFFICIAL_LIST_SLUG_URL.ts';
import { OFFICIAL_LIST_URL } from '$mocks/data/lists/OFFICIAL_LIST_URL.ts';
import { ForeignListSummaryResponseMock } from '$mocks/data/lists/response/ForeignListSummaryResponseMock.ts';
import { OfficialListSummaryResponseMock } from '$mocks/data/lists/response/OfficialListSummaryResponseMock.ts';
import { OwnerlessListSummaryResponseMock } from '$mocks/data/lists/response/OwnerlessListSummaryResponseMock.ts';
import { LIST_SEARCH_URL } from '$mocks/data/search/LIST_SEARCH_URL.ts';
import { server } from '$mocks/server.ts';
import { toRequestLabel } from '$mocks/toRequestLabel.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { httpErrorStatus } from '$test/beds/request/httpErrorStatus.ts';
import { mockLoadEvent } from '$test/beds/request/mockLoadEvent.ts';
import { noContent } from '$test/beds/request/noContent.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { http, HttpResponse, type HttpResponseResolver } from 'msw';
import { describe, expect, it } from 'vitest';
import { load } from './+page.ts';

const SLUG = OfficialListSummaryResponseMock.ids.slug;
const ID = `${OFFICIAL_LIST.id}`;

const loadFor = (list: string) =>
  mockLoadEvent({
    load,
    params: { list },
    url: `http://localhost${LIST_PAGE_SEARCH}`,
  });

const eventFor = (list: string) => loadFor(list).event;

const runLoad = async (list: string) => load(eventFor(list));

const runSlugLoad = async () => runLoad(SLUG);

const serveIdSummary = (response: typeof ForeignListSummaryResponseMock) =>
  server.use(http.get(OFFICIAL_LIST_URL, () => HttpResponse.json(response)));

const serveSlugSummary = (answer: HttpResponseResolver) =>
  server.use(http.get(OFFICIAL_LIST_SLUG_URL, answer));

const serveForeignSummary = () =>
  serveSlugSummary(() => HttpResponse.json(ForeignListSummaryResponseMock));

describe('load: official List', () => {
  it.each([
    { name: 'slug', param: SLUG },
    { name: 'id', param: ID },
  ])(
    'should return the List by its id and its summary for a $name',
    async ({ param }) => {
      expect(await runLoad(param)).toEqual({
        list: OFFICIAL_LIST,
        summary: OfficialListSummaryMappedMock,
      });
    },
  );

  it.each([
    { name: 'slug', param: SLUG, url: OFFICIAL_LIST_SLUG_URL },
    { name: 'id', param: ID, url: OFFICIAL_LIST_URL },
  ])(
    "should send one summary request for a $name and leave the summary where the page reads it by the List's id",
    async ({ param, url }) => {
      const { run, queryClient } = loadFor(param);

      const requests = await captureRequests(run, { pathIncludes: '/lists/' });

      expect(requests).toEqual([toRequestLabel('GET', url)]);
      expect(
        queryClient.getQueryData(
          listSummaryQuery({ list: OFFICIAL_LIST }).queryKey,
        ),
      ).toEqual(OfficialListSummaryMappedMock);
    },
  );

  it("should leave the slug's fetch time on the summary the page reads by the List's id", async () => {
    const { run, queryClient } = loadFor(SLUG);
    const slugKey = listSummaryQuery({
      list: { kind: 'official', id: SLUG },
    }).queryKey;
    const fetchedAt = Date.now() - time.minutes(10);
    queryClient.setQueryData(slugKey, OfficialListSummaryMappedMock, {
      updatedAt: fetchedAt,
    });

    await run();

    expect(
      queryClient.getQueryState(
        listSummaryQuery({ list: OFFICIAL_LIST }).queryKey,
      )?.dataUpdatedAt,
    ).toBe(fetchedAt);
  });

  it('should raise a 404 for a List the API answers with no content', async () => {
    serveSlugSummary(noContent);

    expect(await httpErrorStatus(runSlugLoad)).toBe(404);
  });

  it('should raise a 404 for a List the API does not know', async () => {
    serveSlugSummary(notFound);

    expect(await httpErrorStatus(runSlugLoad)).toBe(404);
  });

  it('should redirect a slug a personal List shares to the official List, keeping the query', async () => {
    serveForeignSummary();
    const event = eventFor(SLUG);

    await expect(load(event)).rejects.toMatchObject({
      status: 307,
      location: `${OFFICIAL_LIST_PAGE_PATH}${LIST_PAGE_SEARCH}`,
    });
    expect(event.trackedUrlReads).toEqual([]);
  });

  it('should raise the status a failed search answers', async () => {
    serveForeignSummary();
    server.use(
      http.get(LIST_SEARCH_URL, () => new HttpResponse(null, { status: 503 })),
    );

    expect(await httpErrorStatus(runSlugLoad)).toBe(503);
  });

  it('should raise a 404 when a non-official answer leads to no page', async () => {
    serveIdSummary(OwnerlessListSummaryResponseMock);

    expect(await httpErrorStatus(() => runLoad(ID))).toBe(404);
  });
});
