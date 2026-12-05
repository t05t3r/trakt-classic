import type { CalendarTab } from '$lib/requests/models/CalendarTab.ts';
import type { CalendarEntry } from '$lib/requests/models/CalendarEntry.ts';
import { calendarQuery } from '$lib/requests/queries/calendars/calendarQuery.ts';
import { MATRIX_ROW } from '$mocks/data/calendars/MATRIX_ROW.ts';
import { CalendarMoviesResponseMock } from '$mocks/data/calendars/response/CalendarMoviesResponseMock.ts';
import { holdCalendarRows } from '$test/beds/calendar/holdCalendarRows.ts';
import { serveCalendarRows } from '$test/beds/calendar/serveCalendarRows.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { waitForSuccess } from '$test/beds/query/waitForSuccess.ts';
import { collectDistinctStates } from '$test/beds/store/collectDistinctStates.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { BehaviorSubject, map } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';
import { type Tagged, useTaggedQuery } from './useTaggedQuery.ts';

type TaggedTab = Tagged<CalendarTab, ReadonlyArray<CalendarEntry>>;

function titleOf(entry: CalendarEntry): string {
  return entry.kind === 'movie' ? entry.movie.title : entry.show.title;
}

// The read, the result's status and the titles it holds, so a mismatch reads plainly.
function describeTagged({ read, result }: TaggedTab): string {
  const titles = result.data?.map(titleOf).join(', ');

  return titles
    ? `${read}: ${result.status} ${titles}`
    : `${read}: ${result.status}`;
}

async function renderTagged() {
  const tab$ = new BehaviorSubject<CalendarTab>('shows-movies');
  const tagged = await renderStore(() =>
    useTaggedQuery(
      tab$,
      (tab) =>
        calendarQuery({
          target: 'my',
          tab,
          startDate: '2024-11-05',
          days: 9,
          group: false,
        }),
    )
  );
  const reads = collectDistinctStates(tagged.pipe(map(describeTagged)));
  const settled = () =>
    waitForSuccess(tagged.pipe(map(({ result }) => result)));

  return { tab$, reads, settled };
}

describe('useTaggedQuery', () => {
  beforeEach(() => {
    serveCalendarRows(CalendarMoviesResponseMock);
    serveCalendarRows([MATRIX_ROW], 'movies');
  });

  it('should tag each result with the read its query answers', async () => {
    const { tab$, reads, settled } = await renderTagged();
    await settled();

    tab$.next('movies');
    await settled();

    expect(reads).toEqual([
      'shows-movies: pending',
      'shows-movies: success Heretic',
      'movies: pending',
      'movies: success The Matrix',
    ]);
  });

  it('should tag a cached result with the new read in the call that moves to it', async () => {
    const { tab$, reads, settled } = await renderTagged();
    await settled();
    tab$.next('movies');
    await settled();

    tab$.next('shows-movies');

    expect(reads).toEqual([
      'shows-movies: pending',
      'shows-movies: success Heretic',
      'movies: pending',
      'movies: success The Matrix',
      'shows-movies: success Heretic',
    ]);
  });

  it('should keep the previous read while a pending result does not change', async () => {
    const mediaRows = holdCalendarRows();
    const movieRows = holdCalendarRows('movies');
    const { tab$, reads, settled } = await renderTagged();
    await mediaRows.requested;

    tab$.next('movies');
    await movieRows.requested;
    await waitNegativeClaim();

    expect(reads).toEqual(['shows-movies: pending']);

    movieRows.release();
    await settled();

    expect(reads).toEqual([
      'shows-movies: pending',
      'movies: success The Matrix',
    ]);
  });
});
