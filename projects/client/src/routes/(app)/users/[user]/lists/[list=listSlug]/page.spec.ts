import { FOREIGN_LIST } from '$mocks/data/lists/FOREIGN_LIST.ts';
import { FOREIGN_LIST_ID_URL } from '$mocks/data/lists/FOREIGN_LIST_ID_URL.ts';
import { FOREIGN_LIST_PAGE_PATH } from '$mocks/data/lists/FOREIGN_LIST_PAGE_PATH.ts';
import { FOREIGN_LIST_URL } from '$mocks/data/lists/FOREIGN_LIST_URL.ts';
import { LIST_PAGE_SEARCH } from '$mocks/data/lists/LIST_PAGE_SEARCH.ts';
import { ForeignListSummaryMappedMock } from '$mocks/data/lists/mapped/ForeignListSummaryMappedMock.ts';
import { ForeignListSummaryResponseMock } from '$mocks/data/lists/response/ForeignListSummaryResponseMock.ts';
import { OwnerlessListSummaryResponseMock } from '$mocks/data/lists/response/OwnerlessListSummaryResponseMock.ts';
import { SHARED_LIST } from '$mocks/data/lists/SHARED_LIST.ts';
import { COLLABORATIONS_URL } from '$mocks/data/users/COLLABORATIONS_URL.ts';
import { SHARED_MEDIA_LIST } from '$mocks/data/users/SHARED_MEDIA_LIST.ts';
import { noContent } from '$mocks/noContent.ts';
import { server } from '$mocks/server.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { httpErrorStatus } from '$test/beds/request/httpErrorStatus.ts';
import { mockLoadEvent } from '$test/beds/request/mockLoadEvent.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { rateLimited } from '$test/beds/request/rateLimited.ts';
import { http, HttpResponse, type HttpResponseResolver } from 'msw';
import { describe, expect, it } from 'vitest';
import { load } from './+page.ts';

const ID = `${ForeignListSummaryResponseMock.ids.trakt}`;

const eventFor = (list: string) =>
  mockLoadEvent({
    load,
    params: { user: FOREIGN_LIST.user, list },
    url: `http://localhost${LIST_PAGE_SEARCH}`,
  }).event;

const runLoad = async (list: string = FOREIGN_LIST.slug) =>
  load(eventFor(list));

const serveSummary = (answer: HttpResponseResolver) =>
  server.use(http.get(FOREIGN_LIST_URL, answer));

const serveIdSummary = (response: typeof ForeignListSummaryResponseMock) =>
  server.use(http.get(FOREIGN_LIST_ID_URL, () => HttpResponse.json(response)));

describe('load: personal List', () => {
  it('should return the List and its summary for the page', async () => {
    expect(await runLoad()).toEqual({
      list: FOREIGN_LIST,
      summary: ForeignListSummaryMappedMock,
    });
  });

  it("should redirect a List's id to its slug's page, keeping the query", async () => {
    serveIdSummary(ForeignListSummaryResponseMock);
    const event = eventFor(ID);

    await expect(load(event)).rejects.toMatchObject({
      status: 307,
      location: `${FOREIGN_LIST_PAGE_PATH}${LIST_PAGE_SEARCH}`,
    });
    expect(event.trackedUrlReads).toEqual([]);
  });

  it("should keep a List's id when the API omits its owner's slug", async () => {
    serveIdSummary(OwnerlessListSummaryResponseMock);

    expect(await runLoad(ID)).toMatchObject({
      list: { ...FOREIGN_LIST, slug: ID },
    });
  });

  it('should return a private List shared with the viewer', async () => {
    expect(await runLoad(SHARED_LIST.slug)).toEqual({
      list: SHARED_LIST,
      summary: SHARED_MEDIA_LIST,
    });
  });

  it('should raise a 404 for a List the API answers with no content and the viewer does not collaborate on', async () => {
    serveSummary(noContent);

    expect(await httpErrorStatus(runLoad)).toBe(404);
  });

  it("should raise the collaborations read's status, not a 404, when that read fails", async () => {
    failOnce(COLLABORATIONS_URL, rateLimited());

    expect(await httpErrorStatus(() => runLoad(SHARED_LIST.slug))).toBe(429);
  });

  it('should raise a 404 for a List the API does not know', async () => {
    serveSummary(notFound);

    expect(await httpErrorStatus(runLoad)).toBe(404);
  });
});
