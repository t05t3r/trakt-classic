import { httpErrorStatus } from '$test/beds/request/httpErrorStatus.ts';
import { describe, expect, it } from 'vitest';
import { load, ssr } from './+layout.ts';

type LoadEvent = Parameters<typeof load>[0];

const TODAY_ROUTE = '/(app)/calendars/[[start=date]]';
const MY_ROUTE = '/(app)/calendars/my/[tab=calendarTab]/[[start=date]]';
const ALL_ROUTE = '/(app)/calendars/[tab=calendarTab]/[[start=date]]';

const eventFor = (
  id: string,
  params: { tab?: string; start?: string },
) => ({ params, route: { id } }) as LoadEvent;

describe('load: calendars layout', () => {
  it('should not render on the server', () => {
    expect(ssr).toBe(false);
  });

  it.each(
    [
      [TODAY_ROUTE, {}, {
        target: 'my',
        tab: 'shows-movies',
        start: undefined,
      }],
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
      [MY_ROUTE, { tab: 'dvd' }, {
        target: 'my',
        tab: 'dvd',
        start: undefined,
      }],
      [
        ALL_ROUTE,
        { tab: 'premieres', start: '2026-07-07' },
        { target: 'all', tab: 'premieres', start: '2026-07-07' },
      ],
    ] as const,
  )('should read %s with %j as the week %j', async (id, params, week) => {
    expect(await load(eventFor(id, params))).toEqual({ week });
  });

  it('should raise a 404 for Shows & Movies under All', async () => {
    const event = eventFor(ALL_ROUTE, { tab: 'shows-movies' });

    expect(await httpErrorStatus(async () => load(event))).toBe(404);
  });
});
