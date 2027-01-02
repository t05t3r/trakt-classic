import { httpErrorStatus } from '#test/beds/request/httpErrorStatus.ts';
import { mockLoadEvent } from '#test/beds/request/mockLoadEvent.ts';
import { describe, expect, it } from 'vitest';
import { load, ssr } from './+layout.ts';

const TODAY_ROUTE = '/(app)/calendars/[[start=date]]';
const MY_ROUTE = '/(app)/calendars/my/[tab=calendarTab]/[[start=date]]';
const ALL_ROUTE = '/(app)/calendars/[tab=calendarTab]/[[start=date]]';

describe('load: calendars layout', () => {
  it('should not render on the server', () => {
    expect(ssr).toBe(false);
  });

  it.each([
    [
      TODAY_ROUTE,
      {},
      {
        target: 'my',
        tab: 'shows-movies',
        start: undefined,
      },
    ],
    [
      TODAY_ROUTE,
      { start: '2026-07-07' },
      { target: 'my', tab: 'shows-movies', start: '2026-07-07' },
    ],
    [
      MY_ROUTE,
      { tab: 'shows-movies', start: '2026-07-07' },
      { target: 'my', tab: 'shows-movies', start: '2026-07-07' },
    ],
    [
      MY_ROUTE,
      { tab: 'dvd' },
      {
        target: 'my',
        tab: 'dvd',
        start: undefined,
      },
    ],
    [
      ALL_ROUTE,
      { tab: 'premieres', start: '2026-07-07' },
      { target: 'all', tab: 'premieres', start: '2026-07-07' },
    ],
  ] as const)('should read %s with %j as the week %j', async (routeId, params, week) => {
    const { event } = mockLoadEvent({ load, params, routeId });

    expect(await load(event)).toEqual({ week });
  });

  it('should raise a 404 for Shows & Movies under All', async () => {
    const { event } = mockLoadEvent({
      load,
      params: { tab: 'shows-movies' },
      routeId: ALL_ROUTE,
    });

    expect(await httpErrorStatus(async () => load(event))).toBe(404);
  });
});
