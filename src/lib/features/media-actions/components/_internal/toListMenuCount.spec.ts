import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
import type { NeverEmptyStatus } from '#lib/components/feedback/SectionStatus.ts';
import { EMPTY_STATUS } from '#test/beds/status/EMPTY_STATUS.ts';
import { FAILED_STATUS } from '#test/beds/status/FAILED_STATUS.ts';
import { READY_STATUS } from '#test/beds/status/READY_STATUS.ts';
import { describe, expect, it, vi } from 'vitest';
import { toListMenuCount } from './toListMenuCount.ts';

const membership = (
  isListed: boolean | undefined,
  status: NeverEmptyStatus<unknown> = READY_STATUS,
) => ({ isListed, status });

describe('util: toListMenuCount', () => {
  it('should count the Lists that hold the title, out of all of them', () => {
    expect(
      toListMenuCount({
        lists: [READY_STATUS, EMPTY_STATUS],
        memberships: [membership(true), membership(false), membership(true)],
      }),
    ).toEqual({ kind: 'ready', data: { on: 2, total: 3 } });
  });

  it.each([
    {
      what: 'which Lists there are',
      lists: [READY_STATUS, LOADING_STATUS],
      memberships: [membership(true)],
    },
    {
      what: 'whether a List holds the title',
      lists: [READY_STATUS],
      memberships: [membership(true), membership(undefined, LOADING_STATUS)],
    },
    {
      what: 'whether a List holds the title, with a write pending on it',
      lists: [READY_STATUS],
      memberships: [membership(true, LOADING_STATUS)],
    },
    {
      what: "a List's membership at all",
      lists: [READY_STATUS],
      memberships: [membership(true), undefined],
    },
    {
      what: 'one List while another failed',
      lists: [FAILED_STATUS],
      memberships: [membership(undefined, LOADING_STATUS)],
    },
  ])('should read as loading until it knows $what', ({ lists, memberships }) => {
    expect(toListMenuCount({ lists, memberships })).toEqual(LOADING_STATUS);
  });

  it('should fail with one retry of every failed read, a known List included', () => {
    const retryLists = vi.fn();
    const retryKnown = vi.fn();
    const retryUnknown = vi.fn();

    const count = toListMenuCount({
      lists: [{ kind: 'error', retry: retryLists }, READY_STATUS],
      memberships: [
        membership(true, { kind: 'error', retry: retryKnown }),
        membership(undefined, { kind: 'error', retry: retryUnknown }),
      ],
    });
    if (count.kind === 'error') count.retry();

    expect(count.kind).toBe('error');
    expect(retryLists).toHaveBeenCalledOnce();
    expect(retryKnown).toHaveBeenCalledOnce();
    expect(retryUnknown).toHaveBeenCalledOnce();
  });
});
