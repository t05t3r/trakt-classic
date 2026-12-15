import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { EMPTY_STATUS } from '$test/beds/status/EMPTY_STATUS.ts';
import { RATE_LIMITED_STATUS } from '$test/beds/status/RATE_LIMITED_STATUS.ts';
import { describe, expect, it, vi } from 'vitest';
import { toFailedStatus } from './toFailedStatus.ts';

const READY: SectionStatus<string> = { kind: 'ready', data: 'known' };

const failed = (retry: () => void): SectionStatus<never> => ({
  kind: 'error',
  retry,
});

describe('toFailedStatus', () => {
  it('should read no failure when no read failed', () => {
    expect(toFailedStatus([LOADING_STATUS, EMPTY_STATUS, READY]))
      .toBeUndefined();
  });

  it('should read no failure for no reads', () => {
    expect(toFailedStatus([])).toBeUndefined();
  });

  it('should read one error when a read failed, beside reads that did not', () => {
    const retry = vi.fn();

    const status = toFailedStatus([READY, failed(retry), LOADING_STATUS]);
    status?.retry();

    expect(status?.kind).toBe('error');
    expect(retry).toHaveBeenCalledOnce();
  });

  it('should retry every failed read, each once', () => {
    const first = vi.fn();
    const second = vi.fn();

    toFailedStatus([failed(first), READY, failed(second)])?.retry();

    expect(first).toHaveBeenCalledOnce();
    expect(second).toHaveBeenCalledOnce();
  });

  it('should name the rate limit when any failed read was rate-limited', () => {
    const status = toFailedStatus([
      failed(vi.fn()),
      RATE_LIMITED_STATUS,
    ]);

    expect(status).toStrictEqual({
      kind: 'error',
      retry: expect.any(Function),
      isRateLimited: true,
    });
  });

  it('should not name the rate limit when no failed read was rate-limited', () => {
    const status = toFailedStatus([failed(vi.fn()), failed(vi.fn())]);

    expect(status).toStrictEqual({
      kind: 'error',
      retry: expect.any(Function),
      isRateLimited: false,
    });
  });
});
