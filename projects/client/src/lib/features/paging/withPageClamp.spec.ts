import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { EMPTY_STATUS } from '$test/beds/status/EMPTY_STATUS.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { READY_STATUS } from '$test/beds/status/READY_STATUS.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { statusOf } from '$test/beds/store/statusOf.ts';
import { Subject, tap } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { withPageClamp } from './withPageClamp.ts';

type PageOf = {
  status: SectionStatus<ReadonlyArray<string>>;
  current?: number;
  total: number | undefined;
};

// Page 5 unless said otherwise, with a field the clamp knows nothing of.
function pageOf({ status, current = 5, total }: PageOf) {
  return { status, pages: { current, total }, itemCount: 100 };
}

function clampedPage() {
  const source = new Subject<ReturnType<typeof pageOf>>();
  const replacePage = vi.fn();

  return {
    source,
    replacePage,
    reading: withPageClamp({ reading: source, replacePage }),
  };
}

describe('withPageClamp', () => {
  it('should read a page past the last as loading throughout, replacing it with the last', () => {
    const { source, replacePage, reading } = clampedPage();
    const statuses = collectStates(statusOf(reading));

    source.next(pageOf({ status: LOADING_STATUS, total: undefined }));
    source.next(pageOf({ status: EMPTY_STATUS, total: 2 }));

    expect(statuses).toEqual([LOADING_STATUS, LOADING_STATUS]);
    expect(replacePage.mock.calls).toEqual([[2]]);
  });

  it.each([EMPTY_STATUS, FAILED_STATUS, READY_STATUS])(
    'should swap only the status of a $kind page past the last',
    (status) => {
      const { source, reading } = clampedPage();
      const readings = collectStates(reading);

      source.next(pageOf({ status, total: 2 }));

      expect(readings).toEqual([{
        status: LOADING_STATUS,
        pages: { current: 5, total: 2 },
        itemCount: 100,
      }]);
    },
  );

  it('should read a page past a total of 1 as loading, replacing it with page 1', () => {
    const { source, replacePage, reading } = clampedPage();
    const statuses = collectStates(statusOf(reading));

    source.next(pageOf({ status: EMPTY_STATUS, current: 2, total: 1 }));

    expect(statuses).toEqual([LOADING_STATUS]);
    expect(replacePage.mock.calls).toEqual([[1]]);
  });

  it.each([
    { name: 'inside the total', total: 9 },
    { name: 'that is the last', total: 5 },
    { name: 'whose total is not known yet', total: undefined },
  ])(
    'should hand on a page $name as it came, replacing nothing',
    async ({ total }) => {
      const { source, replacePage, reading } = clampedPage();
      const readings = collectStates(reading);
      const pages = [EMPTY_STATUS, FAILED_STATUS, READY_STATUS].map((status) =>
        pageOf({ status, total })
      );

      pages.forEach((page) => source.next(page));
      await waitNegativeClaim();

      expect(readings).toEqual(pages);
      expect(replacePage).not.toHaveBeenCalled();
    },
  );

  it('should replace the page once per total, however many readings and readers', () => {
    const { source, replacePage, reading } = clampedPage();
    collectStates(reading);
    collectStates(reading);

    source.next(pageOf({ status: LOADING_STATUS, total: 2 }));
    source.next(pageOf({ status: EMPTY_STATUS, total: 2 }));
    source.next(pageOf({ status: EMPTY_STATUS, total: 3 }));

    expect(replacePage.mock.calls).toEqual([[2], [3]]);
  });

  it('should hand the reading on before it replaces the page', () => {
    const { source, replacePage, reading } = clampedPage();
    const steps: string[] = [];
    replacePage.mockImplementation(() => steps.push('replace'));
    collectStates(reading.pipe(tap(() => steps.push('reading'))));

    source.next(pageOf({ status: EMPTY_STATUS, total: 2 }));

    expect(steps).toEqual(['reading', 'replace']);
  });

  it('should replace nothing for a total that lands after the last reader leaves', async () => {
    const { source, replacePage, reading } = clampedPage();
    const reader = reading.subscribe();
    source.next(pageOf({ status: LOADING_STATUS, total: undefined }));

    reader.unsubscribe();
    // The source outlives its last reader for a while, so the total still lands.
    expect(source.observed).toBe(true);
    source.next(pageOf({ status: EMPTY_STATUS, total: 2 }));
    await waitNegativeClaim();

    expect(replacePage).not.toHaveBeenCalled();
  });
});
