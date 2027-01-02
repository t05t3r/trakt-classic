import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import { EMPTY_STATUS } from '$test/beds/status/EMPTY_STATUS.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { describe, expect, it } from 'vitest';
import { toPageStatus } from './toPageStatus.ts';

const READY = { kind: 'ready', data: [1, 2, 3, 4, 5] } as const;

describe('toPageStatus', () => {
  it.each([
    { page: 1, items: [1, 2] },
    { page: 2, items: [3, 4] },
    { page: 3, items: [5] },
  ])('should read the items of page $page alone', ({ page, items }) => {
    expect(toPageStatus({ status: READY, page, pageSize: 2 })).toEqual({
      kind: 'ready',
      data: items,
    });
  });

  it.each([
    { name: 'a page past the last', status: READY, page: 4 },
    {
      name: 'a list of no items',
      status: { kind: 'ready', data: [] } as const,
      page: 1,
    },
  ])('should read $name as empty', ({ status, page }) => {
    expect(toPageStatus({ status, page, pageSize: 2 })).toEqual(EMPTY_STATUS);
  });

  it.each([LOADING_STATUS, FAILED_STATUS, EMPTY_STATUS])(
    'should pass the $kind status of a list through',
    (status) => {
      expect(toPageStatus({ status, page: 1, pageSize: 2 })).toBe(status);
    },
  );
});
