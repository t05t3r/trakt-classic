import { SYNC_WATCHLIST_URL } from '#mocks/data/sync/SYNC_WATCHLIST_URL.ts';
import { WATCHLIST_PATH } from '#mocks/data/users/WATCHLIST_PATH.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { failOnce } from '#test/beds/request/failOnce.ts';
import { httpErrorStatus } from '#test/beds/request/httpErrorStatus.ts';
import { mockLoadEvent } from '#test/beds/request/mockLoadEvent.ts';
import { rateLimited } from '#test/beds/request/rateLimited.ts';
import { servePaged } from '#test/beds/request/servePaged.ts';
import { describe, expect, it } from 'vitest';
import { load } from './+page.ts';

const buildEvent = () =>
  mockLoadEvent({
    load,
    params: { user: 'me' },
    url: `http://localhost${WATCHLIST_PATH}?sort=title,asc&page=2`,
  }).event;

describe('load: watchlist', () => {
  it('should return the order the headers name as the default sort', async () => {
    servePaged({
      url: SYNC_WATCHLIST_URL,
      body: [],
      sortBy: 'added',
      sortHow: 'desc',
    });

    expect(await load(buildEvent()))
      .toEqual({ defaultSort: { by: 'added', how: 'desc' } });
  });

  it('should read no URL, so a page or filter change never runs it again', async () => {
    const event = buildEvent();

    await load(event);

    expect(event.trackedUrlReads).toEqual([]);
  });

  it('should send no request while the cached preview is fresh', async () => {
    const event = buildEvent();
    const read = () => captureRequests(async () => load(event));

    expect(await read()).toEqual(['GET /sync/watchlist']);
    expect(await read()).toEqual([]);
  });

  it("should raise a failed read's status", async () => {
    failOnce(SYNC_WATCHLIST_URL, rateLimited());

    expect(await httpErrorStatus(async () => load(buildEvent()))).toBe(429);
  });
});
