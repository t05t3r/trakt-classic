import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import { liveReadingOf } from '$test/beds/lists/liveReadingOf.ts';
import { pagedReadingOf } from '$test/beds/lists/pagedReadingOf.ts';
import { shownReadingOf } from '$test/beds/lists/shownReadingOf.ts';
import { EMPTY_STATUS } from '$test/beds/status/EMPTY_STATUS.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { READY_STATUS } from '$test/beds/status/READY_STATUS.ts';
import { describe, expect, it } from 'vitest';
import { holdShownReading } from './holdShownReading.ts';
import { toHeldPages } from './toHeldPages.ts';

const POPULAR = { page: 1, sort: 'popular' };
const POPULAR_2 = { page: 2, sort: 'popular' };
const LIKES = { page: 1, sort: 'likes' };

const FIRST_READING = pagedReadingOf({
  status: READY_STATUS,
  current: 1,
  total: 3,
});

describe('toHeldPages', () => {
  it.each([
    { kind: 'loading', status: LOADING_STATUS },
    { kind: 'empty', status: EMPTY_STATUS },
    { kind: 'failed', status: FAILED_STATUS },
  ])('should give no pages while the reading is $kind', ({ status }) => {
    const reading = pagedReadingOf({ status, current: 1, total: 3 });

    expect(
      toHeldPages(holdShownReading(undefined, liveReadingOf(reading, POPULAR))),
    ).toBeUndefined();
  });

  it('should give no pages before a read emits', () => {
    expect(
      toHeldPages(
        holdShownReading(undefined, liveReadingOf(undefined, POPULAR)),
      ),
    ).toBeUndefined();
  });

  it("should give a ready reading's own pages", () => {
    expect(
      toHeldPages(
        holdShownReading(undefined, liveReadingOf(FIRST_READING, POPULAR)),
      ),
    ).toEqual({ current: 1, total: 3 });
  });

  it.each([
    { change: 'page', values: POPULAR_2, current: 2 },
    { change: 'sort', values: LIKES, current: 1 },
  ])(
    "should keep the held rows' total while a read of another $change loads, at the page it reads",
    ({ values, current }) => {
      const held = holdShownReading(
        { shown: shownReadingOf(FIRST_READING, POPULAR) },
        liveReadingOf(
          pagedReadingOf({ status: LOADING_STATUS, current }),
          values,
        ),
      );

      expect(toHeldPages(held)).toEqual({ current, total: 3 });
    },
  );
});
