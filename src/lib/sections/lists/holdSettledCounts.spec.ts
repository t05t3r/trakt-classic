import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { PageMeta } from '$lib/requests/models/Paginatable.ts';
import { liveReadingOf } from '$test/beds/lists/liveReadingOf.ts';
import { pageMetaOf } from '$test/beds/lists/pageMetaOf.ts';
import { EMPTY_STATUS } from '$test/beds/status/EMPTY_STATUS.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { READY_STATUS } from '$test/beds/status/READY_STATUS.ts';
import { describe, expect, it } from 'vitest';
import { holdSettledCounts } from './holdSettledCounts.ts';

type Status = SectionStatus<ReadonlyArray<string>>;
type Pages = Readonly<{ current: number; total: number | undefined }>;
type Reading = Readonly<{
  status: Status;
  pages: Pages;
  meta: PageMeta | undefined;
}>;
type Values = Readonly<{ page: number; hidesWatched: boolean }>;

const PAGE_1: Values = { page: 1, hidesWatched: false };
const PAGE_2: Values = { page: 2, hidesWatched: false };
const PAGE_2_HIDDEN: Values = { page: 2, hidesWatched: true };

const SAVED = {
  values: PAGE_1,
  counts: { pages: { current: 1, total: 3 }, meta: pageMetaOf(1234) },
};

const LOADING: Reading = {
  status: LOADING_STATUS,
  pages: { current: 2, total: undefined },
  meta: undefined,
};

const settledOf = (status: Status): Reading => ({
  status,
  pages: { current: 2, total: 5 },
  meta: pageMetaOf(99),
});

describe('holdSettledCounts', () => {
  it('should show the saved total and meta under the live page while a page change alone loads', () => {
    expect(holdSettledCounts({ saved: SAVED }, liveReadingOf(LOADING, PAGE_2)))
      .toEqual({
        saved: SAVED,
        live: LOADING,
        counts: { pages: { current: 2, total: 3 }, meta: pageMetaOf(1234) },
      });
  });

  it('should show the saved total and meta while the reader has none for the live key', () => {
    expect(
      holdSettledCounts({ saved: SAVED }, liveReadingOf(undefined, PAGE_2)),
    ).toEqual({
      saved: SAVED,
      live: undefined,
      counts: { pages: { current: 2, total: 3 }, meta: pageMetaOf(1234) },
    });
  });

  it.each([
    {
      name: 'more than the page changed',
      before: { saved: SAVED },
      saved: SAVED,
      values: PAGE_2_HIDDEN,
    },
    {
      name: 'nothing is saved',
      before: { saved: undefined },
      saved: undefined,
      values: PAGE_2,
    },
    {
      name: 'nothing was held before',
      before: undefined,
      saved: undefined,
      values: PAGE_2,
    },
  ])(
    'should leave the total and the meta unknown while the live reading loads when $name',
    ({ before, saved, values }) => {
      expect(holdSettledCounts(before, liveReadingOf(LOADING, values)))
        .toEqual({
          saved,
          live: LOADING,
          counts: { pages: { current: 2, total: undefined }, meta: undefined },
        });
    },
  );

  it.each([
    { name: 'ready', status: READY_STATUS },
    { name: 'empty', status: EMPTY_STATUS },
  ])(
    'should show and save the counts of a live reading once it is $name',
    ({ status }) => {
      const reading = settledOf(status);

      expect(
        holdSettledCounts(
          { saved: SAVED },
          liveReadingOf(reading, PAGE_2_HIDDEN),
        ),
      )
        .toEqual({
          saved: { values: PAGE_2_HIDDEN, counts: reading },
          live: reading,
          counts: reading,
        });
    },
  );

  it('should show the counts of a failed live reading, and save none', () => {
    const failed = settledOf(FAILED_STATUS);

    expect(holdSettledCounts({ saved: SAVED }, liveReadingOf(failed, PAGE_2)))
      .toEqual({
        saved: SAVED,
        live: failed,
        counts: failed,
      });
  });
});
