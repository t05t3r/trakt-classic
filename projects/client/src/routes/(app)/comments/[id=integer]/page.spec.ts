import { ForeignListSummaryResponseMock } from '$mocks/data/lists/response/ForeignListSummaryResponseMock.ts';
import { HERETIC_ENTRY } from '$mocks/data/movies/HERETIC_ENTRY.ts';
import { WATCHLIST_MOVIE_ROW } from '$mocks/data/sync/WATCHLIST_MOVIE_ROW.ts';
import { commentBodies } from '$test/beds/comments/commentBodies.ts';
import { mediaComment } from '$test/beds/comments/mediaComment.ts';
import { layoutsData } from '$test/beds/component/layoutsData.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { itemOfType } from '$test/beds/dashboard/itemOfType.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { commentResponse } from '$test/beds/request/commentResponse.ts';
import { httpErrorStatus } from '$test/beds/request/httpErrorStatus.ts';
import { mockLoadEvent } from '$test/beds/request/mockLoadEvent.ts';
import { noContent } from '$test/beds/request/noContent.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { waitFor } from '@testing-library/svelte';
import { HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { load, ssr } from './+page.ts';
import Page from './+page.svelte';

const TOP_ID = 10;
const REPLY_ID = 11;
const NESTED_ID = 12;

const { entry } = itemOfType('movie');
const MOVIE = { type: 'movie', entry } as const;

const urlOf = (id: number) => `http://localhost/comments/${id}`;

type CommentAnswer = Parameters<typeof recordSearches>[1];

const serveComment = (id: number, parentId = 0) =>
  recordSearches(urlOf(id), {
    ...commentResponse({ id }),
    parent_id: parentId,
  });

const serveItem = (id: number, answer: CommentAnswer = WATCHLIST_MOVIE_ROW) =>
  recordSearches(`${urlOf(id)}/item`, answer);

const eventFor = (id: number) =>
  mockLoadEvent({ load, params: { id: `${id}` } });

const loadFor = async (id: number) => load(eventFor(id).event);

const unavailable = () => new HttpResponse(null, { status: 503 });

beforeEach(() => {
  serveComment(TOP_ID);
  serveComment(REPLY_ID, TOP_ID);
  serveComment(NESTED_ID, REPLY_ID);
  [TOP_ID, REPLY_ID, NESTED_ID].forEach((id) => serveItem(id));
});

describe('load: a comment', () => {
  it('should not render on the server', () => {
    expect(ssr).toBe(false);
  });

  it.each([
    { name: 'a top comment', id: TOP_ID, reads: [TOP_ID] },
    { name: 'a reply', id: REPLY_ID, reads: [REPLY_ID, TOP_ID] },
    {
      name: 'a reply to a reply',
      id: NESTED_ID,
      reads: [NESTED_ID, REPLY_ID, TOP_ID],
    },
  ])(
    "should give $name's title and the comment on top, reading each once",
    async ({ id, reads }) => {
      const { event, run } = eventFor(id);

      const requests = await captureRequests(run);

      expect(requests.toSorted()).toEqual(
        [
          ...reads.map((read) => `GET /comments/${read}`),
          `GET /comments/${id}/item`,
        ]
          .toSorted(),
      );
      expect(await load(event)).toEqual({
        entry: MOVIE,
        comment: mediaComment({ id: TOP_ID }),
        currentId: id,
      });
    },
  );

  it.each([
    {
      name: 'a 404 for a comment that is gone',
      status: 404,
      serve: () => {
        recordSearches(urlOf(TOP_ID), notFound);
        serveItem(TOP_ID, notFound);
      },
    },
    {
      name: "a 404 for a List's comment",
      status: 404,
      serve: () =>
        serveItem(TOP_ID, {
          type: 'list',
          list: ForeignListSummaryResponseMock,
        }),
    },
    {
      name: 'a 404 for a comment that comes with no content',
      status: 404,
      serve: () => recordSearches(urlOf(TOP_ID), noContent),
    },
    {
      name: 'a 404 for a title that comes with no content',
      status: 404,
      serve: () => serveItem(TOP_ID, noContent),
    },
    {
      name: 'the status of a comment read that failed',
      status: 503,
      serve: () => recordSearches(urlOf(TOP_ID), unavailable),
    },
    {
      name: 'the status of a title read that failed',
      status: 503,
      serve: () => serveItem(TOP_ID, unavailable),
    },
  ])('should raise $name', async ({ status, serve }) => {
    serve();

    expect(await httpErrorStatus(() => loadFor(TOP_ID))).toBe(status);
  });

  it('should raise the 404 of the comment a reply stands under', async () => {
    recordSearches(urlOf(TOP_ID), notFound);

    expect(await httpErrorStatus(() => loadFor(REPLY_ID))).toBe(404);
  });
});

describe('route: a comment', () => {
  it('should show the comment it loaded', async () => {
    renderComponent(Page, {
      props: {
        params: { id: `${TOP_ID}` },
        data: {
          // The layouts' data, which the page never reads.
          ...layoutsData(),
          entry: HERETIC_ENTRY,
          comment: mediaComment({ id: TOP_ID }),
          currentId: TOP_ID,
        },
      },
    });

    await waitFor(() => expect(commentBodies()).toEqual(['Comment 10']));
  });
});
