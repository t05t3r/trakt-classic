import { MY_SHOWS_AND_MOVIES } from '$mocks/data/calendars/MY_SHOWS_AND_MOVIES.ts';
import { urlAt } from '$test/beds/url/urlAt.ts';
import { describe, expect, it } from 'vitest';
import { calendarNavGroups } from './calendarNavGroups.ts';

function hrefsOf(params: Parameters<typeof calendarNavGroups>[0]) {
  return calendarNavGroups(params).map(({ label, items }) => ({
    label,
    hrefs: items.map(({ href }) => href),
  }));
}

describe('util: calendarNavGroups', () => {
  it('should list the My tabs, then the All tabs but Shows & Movies, each group under its target', () => {
    const groups = calendarNavGroups({
      view: MY_SHOWS_AND_MOVIES,
      segment: undefined,
      url: urlAt('/calendars'),
    });

    expect(
      groups.map(({ target, label, items }) => ({
        target,
        label,
        labels: items.map(({ label }) => label),
      })),
    ).toEqual([
      {
        target: 'my',
        label: 'My',
        labels: [
          'Shows & Movies',
          'Shows',
          'Premieres',
          'New Shows',
          'Finales',
          'Movies',
          'Streaming',
          'DVD & Blu-ray',
        ],
      },
      {
        target: 'all',
        label: 'All',
        labels: [
          'Shows',
          'Premieres',
          'New Shows',
          'Finales',
          'Movies',
          'Streaming',
          'DVD & Blu-ray',
        ],
      },
    ]);
  });

  it("should link each tab to its route on today's week", () => {
    expect(
      hrefsOf({
        view: MY_SHOWS_AND_MOVIES,
        segment: undefined,
        url: urlAt('/calendars'),
      }),
    ).toEqual([
      {
        label: 'My',
        hrefs: [
          '/calendars',
          '/calendars/my/shows',
          '/calendars/my/premieres',
          '/calendars/my/new-shows',
          '/calendars/my/finales',
          '/calendars/my/movies',
          '/calendars/my/streaming',
          '/calendars/my/dvd',
        ],
      },
      {
        label: 'All',
        hrefs: [
          '/calendars/shows',
          '/calendars/premieres',
          '/calendars/new-shows',
          '/calendars/finales',
          '/calendars/movies',
          '/calendars/streaming',
          '/calendars/dvd',
        ],
      },
    ]);
  });

  it('should keep the start of a week off today', () => {
    expect(
      hrefsOf({
        view: MY_SHOWS_AND_MOVIES,
        segment: '2026-07-14',
        url: urlAt('/calendars/my/shows-movies/2026-07-14'),
      }),
    ).toEqual([
      {
        label: 'My',
        hrefs: [
          '/calendars/my/shows-movies/2026-07-14',
          '/calendars/my/shows/2026-07-14',
          '/calendars/my/premieres/2026-07-14',
          '/calendars/my/new-shows/2026-07-14',
          '/calendars/my/finales/2026-07-14',
          '/calendars/my/movies/2026-07-14',
          '/calendars/my/streaming/2026-07-14',
          '/calendars/my/dvd/2026-07-14',
        ],
      },
      {
        label: 'All',
        hrefs: [
          '/calendars/shows/2026-07-14',
          '/calendars/premieres/2026-07-14',
          '/calendars/new-shows/2026-07-14',
          '/calendars/finales/2026-07-14',
          '/calendars/movies/2026-07-14',
          '/calendars/streaming/2026-07-14',
          '/calendars/dvd/2026-07-14',
        ],
      },
    ]);
  });

  it.each(
    [
      ['fade', '?fade=watched'],
      ['hide', '?hide=watched'],
    ] as const,
  )('should keep the eye at %s on every link', (_, search) => {
    const hrefs = hrefsOf({
      view: MY_SHOWS_AND_MOVIES,
      segment: '2026-07-14',
      url: urlAt(`/calendars/my/shows-movies/2026-07-14${search}`),
    }).flatMap(({ hrefs }) => hrefs);

    expect(hrefs).toHaveLength(15);
    expect(hrefs.filter((href) => href.endsWith(`/2026-07-14${search}`)))
      .toEqual(hrefs);
  });

  it("should keep the eye on today's week, the bare calendar's link included", () => {
    const hrefs = hrefsOf({
      view: MY_SHOWS_AND_MOVIES,
      segment: undefined,
      url: urlAt('/calendars?hide=watched'),
    }).flatMap(({ hrefs }) => hrefs);

    expect(hrefs).toHaveLength(15);
    expect(hrefs).toContain('/calendars?hide=watched');
    expect(hrefs).toContain('/calendars/dvd?hide=watched');
    expect(hrefs.filter((href) => href.endsWith('?hide=watched')))
      .toEqual(hrefs);
  });

  it.each(
    [
      [MY_SHOWS_AND_MOVIES, 'My', 'Shows & Movies'],
      [{ target: 'my', tab: 'premieres' }, 'My', 'Premieres'],
      [{ target: 'all', tab: 'premieres' }, 'All', 'Premieres'],
    ] as const,
  )('should select only the link of %j', (view, group, label) => {
    const selected = calendarNavGroups({
      view,
      segment: undefined,
      url: urlAt('/calendars'),
    })
      .flatMap(({ label: groupLabel, items }) =>
        items
          .filter(({ selected }) => selected)
          .map(({ label }) => `${groupLabel} · ${label}`)
      );

    expect(selected).toEqual([`${group} · ${label}`]);
  });
});
