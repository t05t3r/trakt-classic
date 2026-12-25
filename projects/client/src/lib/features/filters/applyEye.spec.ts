import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { EMPTY_STATUS } from '$test/beds/status/EMPTY_STATUS.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { RATE_LIMITED_STATUS } from '$test/beds/status/RATE_LIMITED_STATUS.ts';
import { describe, expect, it, vi } from 'vitest';
import { applyEye } from './applyEye.ts';
import type { WatchedFilter } from './stores/useWatchedFilter.ts';

const THINGS = ['Beta', 'Gamma', 'Alpha'];

const readyOf = <T>(data: ReadonlyArray<T>) =>
  ({ kind: 'ready', data }) as const;

// Matches Beta and Alpha.
const judgeOf = (mode: WatchedFilter | null) =>
  ({
    kind: 'ready',
    data: (thing: string) => thing === 'Gamma' ? null : mode,
  }) as const;

describe('applyEye', () => {
  it.each<{
    name: string;
    mode: WatchedFilter | null;
    rows: ReadonlyArray<{ item: string; isFaded: boolean }>;
  }>([
    {
      name: 'keep every item unfaded when the judge matches none',
      mode: null,
      rows: [
        { item: 'Beta', isFaded: false },
        { item: 'Gamma', isFaded: false },
        { item: 'Alpha', isFaded: false },
      ],
    },
    {
      name: 'fade the matched items, in their order, under fade',
      mode: 'fade',
      rows: [
        { item: 'Beta', isFaded: true },
        { item: 'Gamma', isFaded: false },
        { item: 'Alpha', isFaded: true },
      ],
    },
    {
      name: 'drop the matched items under hide',
      mode: 'hide',
      rows: [{ item: 'Gamma', isFaded: false }],
    },
  ])('should $name', ({ mode, rows }) => {
    expect(applyEye({ status: readyOf(THINGS), judge: judgeOf(mode) }))
      .toEqual({ status: readyOf(rows), isEmptiedByHide: false });
  });

  it('should keep a list that hide empties ready, and record it', () => {
    expect(
      applyEye({
        status: readyOf(['Beta', 'Alpha']),
        judge: judgeOf('hide'),
      }),
    ).toEqual({ status: readyOf([]), isEmptiedByHide: true });
  });

  it('should not blame hide for a list that holds nothing', () => {
    expect(applyEye({ status: readyOf([]), judge: judgeOf('hide') }))
      .toEqual({ status: readyOf([]), isEmptiedByHide: false });
  });

  it.each<SectionStatus<ReadonlyArray<string>>>([
    LOADING_STATUS,
    EMPTY_STATUS,
  ])('should read a status of kind $kind as it is', (status) => {
    const eyed = applyEye({ status, judge: judgeOf('hide') });

    expect(eyed.status).toBe(status);
    expect(eyed.isEmptiedByHide).toBe(false);
  });

  it('should read loading while the judge loads', () => {
    const eyed = applyEye({ status: readyOf(THINGS), judge: LOADING_STATUS });

    expect(eyed.status).toBe(LOADING_STATUS);
    expect(eyed.isEmptiedByHide).toBe(false);
  });

  it('should read a failed list as failed while the judge loads', () => {
    const eyed = applyEye({ status: FAILED_STATUS, judge: LOADING_STATUS });

    expect(eyed).toStrictEqual({
      status: {
        kind: 'error',
        retry: expect.any(Function),
        isRateLimited: false,
      },
      isEmptiedByHide: false,
    });
  });

  it.each([
    {
      name: 'the rate limit of a failed list',
      status: RATE_LIMITED_STATUS,
      judge: judgeOf('hide'),
      isRateLimited: true,
    },
    {
      name: 'the rate limit of a failed judge',
      status: readyOf(THINGS),
      judge: RATE_LIMITED_STATUS,
      isRateLimited: true,
    },
    {
      name: 'no rate limit for a judge that failed without one',
      status: readyOf(THINGS),
      judge: FAILED_STATUS,
      isRateLimited: false,
    },
  ])('should name $name', ({ status, judge, isRateLimited }) => {
    expect(applyEye({ status, judge })).toStrictEqual({
      status: { kind: 'error', retry: expect.any(Function), isRateLimited },
      isEmptiedByHide: false,
    });
  });

  it.each([
    { failed: 'the list', isListFailed: true, isJudgeFailed: false },
    { failed: 'the judge', isListFailed: false, isJudgeFailed: true },
    { failed: 'both', isListFailed: true, isJudgeFailed: true },
  ])(
    'should read one error when $failed failed, its retry running each failed read again',
    ({ isListFailed, isJudgeFailed }) => {
      const retryList = vi.fn();
      const retryJudge = vi.fn();

      const { status, isEmptiedByHide } = applyEye({
        status: isListFailed
          ? { kind: 'error', retry: retryList }
          : readyOf(THINGS),
        judge: isJudgeFailed
          ? { kind: 'error', retry: retryJudge }
          : judgeOf('hide'),
      });
      if (status.kind === 'error') status.retry();

      expect(status.kind).toBe('error');
      expect(isEmptiedByHide).toBe(false);
      expect(retryList).toHaveBeenCalledTimes(isListFailed ? 1 : 0);
      expect(retryJudge).toHaveBeenCalledTimes(isJudgeFailed ? 1 : 0);
    },
  );
});
