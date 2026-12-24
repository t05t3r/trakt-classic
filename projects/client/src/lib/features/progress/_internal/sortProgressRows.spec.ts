import type { SortParam } from '$lib/features/view-params/stores/useSortParam.ts';
import { MAX_DATE } from '$lib/utils/MAX_DATE.ts';
import { DEVS_WATCHED_PROGRESS } from '$mocks/data/sync/DEVS_WATCHED_PROGRESS.ts';
import { describe, expect, it } from 'vitest';
import {
  PROGRESS_SORTS,
  type ProgressSortBy,
  type ProgressView,
} from '../PROGRESS_SORTS.ts';
import type { ProgressListEntry } from '../ProgressReading.ts';
import { sortProgressRows } from './sortProgressRows.ts';

type RowParams = Partial<Omit<ProgressListEntry, 'show'>> & {
  show?: Partial<ProgressListEntry['show']>;
};

const rowOf = ({ show, ...row }: RowParams): ProgressListEntry => ({
  ...DEVS_WATCHED_PROGRESS,
  ...row,
  show: { ...DEVS_WATCHED_PROGRESS.show, ...show },
});

// Row 2 has a title and a drop date, and no other value.
const ROWS: ReadonlyArray<ProgressListEntry> = [
  rowOf({
    show: {
      id: 1,
      title: 'The Wire',
      lastAiredAt: new Date('2026-02-01T10:00:00Z'),
      airDate: new Date('2002-06-02T10:00:00Z'),
      votes: 300,
      runtime: 60,
    },
    lastWatchedAt: new Date('2026-03-01T10:00:00Z'),
    hiddenAt: new Date('2026-06-01T10:00:00Z'),
    total: 10,
    completed: 8,
    minutesLeft: 50,
    plays: 8,
  }),
  rowOf({
    show: {
      id: 2,
      title: 'Andor',
      lastAiredAt: undefined,
      airDate: MAX_DATE,
      votes: NaN,
      runtime: NaN,
    },
    lastWatchedAt: null,
    hiddenAt: new Date('2026-07-01T10:00:00Z'),
    total: NaN,
    completed: 0,
    minutesLeft: NaN,
    plays: NaN,
  }),
  rowOf({
    show: {
      id: 3,
      title: 'A Teacher',
      lastAiredAt: new Date('2025-01-01T10:00:00Z'),
      airDate: new Date('2020-11-10T10:00:00Z'),
      votes: 200,
      runtime: 30,
    },
    lastWatchedAt: new Date('2026-05-01T10:00:00Z'),
    hiddenAt: new Date('2026-04-01T10:00:00Z'),
    total: 20,
    completed: 19,
    minutesLeft: 900,
    plays: 30,
  }),
  rowOf({
    show: {
      id: 4,
      title: 'An Idiot Abroad',
      lastAiredAt: new Date('2026-08-01T10:00:00Z'),
      airDate: new Date('2010-09-23T10:00:00Z'),
      votes: 100,
      runtime: 22,
    },
    lastWatchedAt: new Date('2026-01-01T10:00:00Z'),
    hiddenAt: new Date('2026-05-01T10:00:00Z'),
    total: 9,
    completed: 0,
    minutesLeft: 70,
    plays: 2,
  }),
];

const EVERY_SORT = [
  ...new Set(Object.values(PROGRESS_SORTS).flat().map(({ by }) => by)),
];

const idsBy = (
  sort: SortParam<ProgressSortBy<ProgressView>>,
  rows: ReadonlyArray<ProgressListEntry> = ROWS,
) => sortProgressRows({ rows, sort }).map(({ show }) => show.id);

describe('sortProgressRows', () => {
  it.each(
    [
      { by: 'added', key: 'last watch', asc: [4, 1, 3, 2], desc: [3, 1, 4, 2] },
      {
        by: 'released',
        key: 'last aired date',
        asc: [3, 1, 4, 2],
        desc: [4, 1, 3, 2],
      },
      {
        by: 'premiered',
        key: 'first aired date',
        asc: [1, 4, 3, 2],
        desc: [3, 4, 1, 2],
      },
      { by: 'popularity', key: 'votes', asc: [4, 3, 1, 2], desc: [1, 3, 4, 2] },
      {
        by: 'episodes',
        key: 'episodes left',
        asc: [3, 1, 4, 2],
        desc: [4, 1, 3, 2],
      },
      {
        by: 'time',
        key: 'minutes left',
        asc: [1, 4, 3, 2],
        desc: [3, 4, 1, 2],
      },
      { by: 'plays', key: 'plays', asc: [4, 1, 3, 2], desc: [3, 1, 4, 2] },
      { by: 'runtime', key: 'runtime', asc: [4, 3, 1, 2], desc: [1, 3, 4, 2] },
    ] as const,
  )(
    'should sort by the $key under $by, a show without one last both ways',
    ({ by, asc, desc }) => {
      expect(idsBy({ by, how: 'asc' })).toEqual(asc);
      expect(idsBy({ by, how: 'desc' })).toEqual(desc);
    },
  );

  it.each(
    [
      { how: 'asc', ids: [2, 4, 3, 1] },
      { how: 'desc', ids: [1, 3, 4, 2] },
    ] as const,
  )(
    'should sort by title without its leading article, $how',
    ({ how, ids }) => {
      expect(idsBy({ by: 'title', how })).toEqual(ids);
    },
  );

  it.each(
    [
      { how: 'desc', ids: [2, 1, 4, 3] },
      { how: 'asc', ids: [3, 4, 1, 2] },
    ] as const,
  )('should sort by the date dropped, $how', ({ how, ids }) => {
    expect(idsBy({ by: 'hidden', how })).toEqual(ids);
  });

  it.each(['asc', 'desc'] as const)(
    'should list a show dropped at no known date last, %s',
    (how) => {
      const rows = [rowOf({ show: { id: 5 }, hiddenAt: MAX_DATE }), ...ROWS];

      expect(idsBy({ by: 'hidden', how }, rows).at(-1)).toBe(5);
    },
  );

  it.each(
    EVERY_SORT.flatMap((by) => [
      { by, how: 'asc' } as const,
      { by, how: 'desc' } as const,
    ]),
  )(
    'should keep rows of equal values in the order given, under $by $how',
    (sort) => {
      const rows = [3, 1, 2].map((id) => rowOf({ show: { id } }));

      expect(idsBy(sort, rows)).toEqual([3, 1, 2]);
    },
  );
});
