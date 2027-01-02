import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
import { FAILED_STATUS } from '#test/beds/status/FAILED_STATUS.ts';
import { describe, expect, it } from 'vitest';
import { toKnownItemCount } from './toKnownItemCount.ts';

const READY = { kind: 'ready', data: [] } as const;

describe('util: toKnownItemCount', () => {
  it('should read nothing before there is a reading', () => {
    expect(toKnownItemCount(undefined)).toBeUndefined();
  });

  it('should read nothing while the page loads', () => {
    expect(
      toKnownItemCount({
        status: LOADING_STATUS,
        pages: { total: undefined },
        itemCount: undefined,
      }),
    ).toBeUndefined();
  });

  it('should read nothing while a page that landed waits on its count', () => {
    expect(
      toKnownItemCount({
        status: READY,
        pages: { total: undefined },
        itemCount: undefined,
      }),
    ).toBeUndefined();
  });

  it('should read the count once it is known, the page still loading', () => {
    expect(
      toKnownItemCount({
        status: LOADING_STATUS,
        pages: { total: 2 },
        itemCount: 12,
      }),
    ).toBe(12);
  });

  it('should read a count of zero', () => {
    expect(
      toKnownItemCount({
        status: { kind: 'empty' },
        pages: { total: 1 },
        itemCount: 0,
      }),
    ).toBe(0);
  });

  it('should read null once the page counts landed with no item count', () => {
    expect(
      toKnownItemCount({
        status: READY,
        pages: { total: 1 },
        itemCount: undefined,
      }),
    ).toBeNull();
  });

  it('should read null once a failed read leaves the count unknown', () => {
    expect(
      toKnownItemCount({
        status: FAILED_STATUS,
        pages: { total: undefined },
        itemCount: undefined,
      }),
    ).toBeNull();
  });
});
