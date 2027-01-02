import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
import { EMPTY_STATUS } from '#test/beds/status/EMPTY_STATUS.ts';
import { FAILED_STATUS } from '#test/beds/status/FAILED_STATUS.ts';
import { READY_STATUS } from '#test/beds/status/READY_STATUS.ts';
import { describe, expect, it, vi } from 'vitest';
import { toUnsettledStatus } from './toUnsettledStatus.ts';

describe('toUnsettledStatus', () => {
  it('should read as loading while any read loads, one that failed included', () => {
    expect(toUnsettledStatus([READY_STATUS, FAILED_STATUS, LOADING_STATUS])).toEqual({
      kind: 'loading',
    });
  });

  it('should read one error, which retries each failed read, once none loads', () => {
    const first = vi.fn();
    const second = vi.fn();

    const status = toUnsettledStatus([
      { kind: 'error', retry: first },
      READY_STATUS,
      { kind: 'error', retry: second, isRateLimited: true },
    ]);
    if (status?.kind === 'error') status.retry();

    expect(status).toMatchObject({ kind: 'error', isRateLimited: true });
    expect(first).toHaveBeenCalledOnce();
    expect(second).toHaveBeenCalledOnce();
  });

  it('should give no status once every read is known', () => {
    expect(toUnsettledStatus([READY_STATUS, EMPTY_STATUS])).toBeUndefined();
  });

  it('should give no status for no reads', () => {
    expect(toUnsettledStatus([])).toBeUndefined();
  });
});
