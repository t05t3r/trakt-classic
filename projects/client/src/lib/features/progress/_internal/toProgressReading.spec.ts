import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { EyeMode } from '$lib/features/filters/EYE_STATES.ts';
import { toListItemCover } from '$lib/features/media-card/toListItemCover.ts';
import { toMediaCard } from '$lib/features/media-card/toMediaCard.ts';
import type {
  ProgressListEntry,
  ProgressReading,
} from '$lib/features/progress/ProgressReading.ts';
import { MAX_DATE } from '$lib/utils/MAX_DATE.ts';
import { PROGRESS_PAGE_SIZE } from '$lib/utils/PROGRESS_PAGE_SIZE.ts';
import { DEVS_WATCHED_PROGRESS } from '$mocks/data/sync/DEVS_WATCHED_PROGRESS.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { DROPPED_AT } from '$mocks/data/users/DROPPED_AT.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { describe, expect, it } from 'vitest';
import { toProgressReading } from './toProgressReading.ts';

// Devs is 5 of 8 in with 156 minutes left; Silo is complete, 10 of 10.
const DEVS_ROW: ProgressListEntry = DEVS_WATCHED_PROGRESS;
const SILO_ROW: ProgressListEntry = {
  ...DEVS_WATCHED_PROGRESS,
  show: ShowSiloMappedMock,
  total: 10,
  completed: 10,
  minutesLeft: -3,
};

const ready = (entries: ReadonlyArray<ProgressListEntry>) => ({
  kind: 'ready',
  data: entries.map((entry) => ({
    entry,
    card: toMediaCard({ type: 'show', show: entry.show }),
  })),
} as const);

// Answers each show by its id, and neither fades nor hides any other.
const judgeOf = (modes: Readonly<Record<number, EyeMode>>) => ({
  kind: 'ready',
  data: ({ entry }: { entry: ProgressListEntry }) =>
    modes[entry.show.id] ?? null,
} as const);

const NO_EYE = judgeOf({});

const FAILED_READING = {
  kind: 'error',
  retry: expect.any(Function),
  isRateLimited: false,
} as const;

const rowsOf = ({ status }: ProgressReading) =>
  status.kind === 'ready' ? status.data : [];

describe('toProgressReading', () => {
  it.each(
    [
      {
        name: 'rows that load',
        status: LOADING_STATUS,
        judge: NO_EYE,
        shown: LOADING_STATUS,
        sums: 'not known yet',
        stats: undefined,
      },
      {
        name: 'rows that failed',
        status: FAILED_STATUS,
        judge: NO_EYE,
        shown: FAILED_READING,
        sums: 'known as none',
        stats: null,
      },
      {
        name: 'a judge that waits',
        status: ready([DEVS_ROW]),
        judge: LOADING_STATUS,
        shown: LOADING_STATUS,
        sums: 'not known yet',
        stats: undefined,
      },
      {
        name: 'a judge that failed',
        status: ready([DEVS_ROW]),
        judge: FAILED_STATUS,
        shown: FAILED_READING,
        sums: 'known as none',
        stats: null,
      },
    ] as const,
  )(
    'should read $name as $shown.kind, with no rows, no count, and sums $sums',
    ({ status, judge, shown, stats }) => {
      const reading = toProgressReading({ status, judge, page: 1 });

      expect(reading).toEqual({
        status: shown,
        isEmptiedByHide: false,
        pages: { current: 1, total: undefined },
        itemCount: undefined,
        cover: undefined,
        entries: undefined,
        stats,
      });
    },
  );

  it("should read each row with its show's card and the first row's cover, and sum the header", () => {
    const reading = toProgressReading({
      status: ready([DEVS_ROW, SILO_ROW]),
      judge: NO_EYE,
      page: 1,
    });

    expect(reading).toEqual({
      status: {
        kind: 'ready',
        data: [
          {
            entry: DEVS_ROW,
            card: toMediaCard({ type: 'show', show: DEVS_ROW.show }),
            isFaded: false,
            droppedAt: undefined,
          },
          {
            entry: SILO_ROW,
            card: toMediaCard({ type: 'show', show: SILO_ROW.show }),
            isFaded: false,
            droppedAt: undefined,
          },
        ],
      },
      isEmptiedByHide: false,
      pages: { current: 1, total: 1 },
      itemCount: 2,
      cover: toListItemCover({ type: 'show', show: DEVS_ROW.show }),
      entries: [DEVS_ROW, SILO_ROW],
      stats: { completed: 15, aired: 18, minutesLeft: 156, shows: 2 },
    });
  });

  it('should read no rows as empty, with zero sums', () => {
    const reading = toProgressReading({
      status: ready([]),
      judge: NO_EYE,
      page: 1,
    });

    expect(reading.status).toEqual({ kind: 'empty' });
    expect(reading.isEmptiedByHide).toBe(false);
    expect(reading.stats).toEqual({
      completed: 0,
      aired: 0,
      minutesLeft: 0,
      shows: 0,
    });
  });

  it.each(
    [
      { mode: 'fade', faded: [false, true] },
      { mode: 'hide', faded: [false] },
      { mode: null, faded: [false, false] },
    ] as const,
  )(
    'should fade the rows its judge fades, and those alone, under $mode',
    ({ mode, faded }) => {
      const reading = toProgressReading({
        status: ready([DEVS_ROW, SILO_ROW]),
        judge: mode ? judgeOf({ [SILO_ROW.show.id]: mode }) : NO_EYE,
        page: 1,
      });

      expect(rowsOf(reading).map(({ isFaded }) => isFaded)).toEqual(faded);
    },
  );

  it('should leave a hidden row out of the rows, the count, the cover and the sums', () => {
    const reading = toProgressReading({
      status: ready([DEVS_ROW, SILO_ROW]),
      judge: judgeOf({ [DEVS_ROW.show.id]: 'hide' }),
      page: 1,
    });

    expect(reading).toMatchObject({
      isEmptiedByHide: false,
      itemCount: 1,
      cover: toListItemCover({ type: 'show', show: SILO_ROW.show }),
      entries: [SILO_ROW],
      stats: { completed: 10, aired: 10, minutesLeft: 0, shows: 1 },
    });
  });

  it('should record that the Hide emptied the rows, with zero sums', () => {
    const reading = toProgressReading({
      status: ready([DEVS_ROW]),
      judge: judgeOf({ [DEVS_ROW.show.id]: 'hide' }),
      page: 1,
    });

    expect(reading).toMatchObject({
      status: { kind: 'empty' },
      isEmptiedByHide: true,
      itemCount: 0,
      stats: { completed: 0, aired: 0, minutesLeft: 0, shows: 0 },
    });
  });

  it("should carry a dropped row's date on its row", () => {
    const reading = toProgressReading({
      status: ready([{ ...DEVS_ROW, hiddenAt: DROPPED_AT }]),
      judge: NO_EYE,
      page: 1,
    });

    expect(rowsOf(reading).map(({ droppedAt }) => droppedAt)).toEqual([
      DROPPED_AT,
    ]);
  });

  it('should carry no date on a dropped row whose date is not known', () => {
    const reading = toProgressReading({
      status: ready([{ ...DEVS_ROW, hiddenAt: MAX_DATE }]),
      judge: NO_EYE,
      page: 1,
    });

    expect(rowsOf(reading).map(({ droppedAt }) => droppedAt)).toEqual([
      undefined,
    ]);
  });

  it('should page the rows and sum the header over every page', () => {
    const rows = Array.from(
      { length: PROGRESS_PAGE_SIZE + 1 },
      (_, index) => ({
        ...DEVS_ROW,
        show: { ...DEVS_ROW.show, id: index + 1 },
      }),
    );

    const reading = toProgressReading({
      status: ready(rows),
      judge: NO_EYE,
      page: 2,
    });

    expect(rowsOf(reading).map(({ entry }) => entry.show.id)).toEqual([
      PROGRESS_PAGE_SIZE + 1,
    ]);
    expect(reading.pages).toEqual({ current: 2, total: 2 });
    expect(reading.itemCount).toBe(PROGRESS_PAGE_SIZE + 1);
    expect(reading.stats?.shows).toBe(PROGRESS_PAGE_SIZE + 1);
  });
});
