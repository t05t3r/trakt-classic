import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { EMPTY_STATUS } from '$test/beds/status/EMPTY_STATUS.ts';
import { RATE_LIMITED_STATUS } from '$test/beds/status/RATE_LIMITED_STATUS.ts';
import { describe, expect, it, vi } from 'vitest';
import { toWatchedRows } from './toWatchedRows.ts';

const THINGS = ['Beta', 'Gamma', 'Alpha'];
const READY: SectionStatus<ReadonlyArray<string>> = {
  kind: 'ready',
  data: THINGS,
};
const KNOWN = { kind: 'ready', data: new Set(['Beta', 'Alpha']) } as const;

const isWatched = (thing: string, watched: ReadonlySet<string>) =>
  watched.has(thing);

describe('toWatchedRows', () => {
  it('should keep every item unfaded without a filter, whatever the watched data reads', () => {
    expect(
      toWatchedRows({
        status: READY,
        filter: null,
        known: LOADING_STATUS,
        isWatched,
      }),
    ).toEqual({
      kind: 'ready',
      data: [
        { item: 'Beta', isFaded: false },
        { item: 'Gamma', isFaded: false },
        { item: 'Alpha', isFaded: false },
      ],
    });
  });

  it.each(['fade', 'hide'] as const)(
    'should read loading under %s while the watched data loads',
    (filter) => {
      expect(
        toWatchedRows({
          status: READY,
          filter,
          known: LOADING_STATUS,
          isWatched,
        }),
      ).toBe(LOADING_STATUS);
    },
  );

  it.each(['fade', 'hide'] as const)(
    "should read the watched data's error, with its retry, under %s",
    (filter) => {
      const retry = vi.fn();

      const rows = toWatchedRows({
        status: READY,
        filter,
        known: { ...RATE_LIMITED_STATUS, retry },
        isWatched,
      });
      if (rows.kind === 'error') rows.retry();

      expect(rows).toStrictEqual({
        ...RATE_LIMITED_STATUS,
        retry: expect.any(Function),
      });
      expect(retry).toHaveBeenCalledOnce();
    },
  );

  it.each(['fade', 'hide'] as const)(
    'should count nothing as watched under %s once the watched data reads empty',
    (filter) => {
      expect(
        toWatchedRows({
          status: READY,
          filter,
          known: EMPTY_STATUS,
          isWatched: () => true,
        }),
      ).toEqual({
        kind: 'ready',
        data: [
          { item: 'Beta', isFaded: false },
          { item: 'Gamma', isFaded: false },
          { item: 'Alpha', isFaded: false },
        ],
      });
    },
  );

  it("should read the list's error, with its retry, once the watched data is known", () => {
    const retry = vi.fn();

    const rows = toWatchedRows({
      status: { ...RATE_LIMITED_STATUS, retry },
      filter: 'hide',
      known: KNOWN,
      isWatched,
    });
    if (rows.kind === 'error') rows.retry();

    expect(rows).toStrictEqual({
      ...RATE_LIMITED_STATUS,
      retry: expect.any(Function),
    });
    expect(retry).toHaveBeenCalledOnce();
  });

  it.each([LOADING_STATUS, EMPTY_STATUS])(
    'should read a status of kind $kind as it is once the watched data is known',
    (status) => {
      expect(toWatchedRows({ status, filter: 'hide', known: KNOWN, isWatched }))
        .toBe(status);
    },
  );

  it('should keep a list the filter empties ready, with no rows', () => {
    const status = { kind: 'ready', data: ['Beta', 'Alpha'] } as const;

    expect(toWatchedRows({ status, filter: 'hide', known: KNOWN, isWatched }))
      .toEqual({ kind: 'ready', data: [] });
  });
});
