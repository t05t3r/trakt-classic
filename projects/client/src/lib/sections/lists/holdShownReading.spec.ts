import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { LiveReading } from '$lib/sections/lists/LiveReading.ts';
import { liveReadingOf } from '$test/beds/lists/liveReadingOf.ts';
import { valuesKey } from '$lib/features/query/valuesKey.ts';
import { EMPTY_STATUS } from '$test/beds/status/EMPTY_STATUS.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { READY_STATUS } from '$test/beds/status/READY_STATUS.ts';
import { describe, expect, it } from 'vitest';
import { holdShownReading, type ShownReading } from './holdShownReading.ts';

type Status = SectionStatus<ReadonlyArray<string>>;
type Pages = Readonly<{ current: number; total: number | undefined }>;
type Reading = Readonly<{ status: Status; pages: Pages }>;
type Values = Readonly<{ page: number; sort: string }>;

const readingOf = (status: Status, pages: Pages): Reading => ({
  status,
  pages,
});

const PAGE_1: Values = { page: 1, sort: 'added' };
const PAGE_2: Values = { page: 2, sort: 'added' };
const PAGE_2_BY_TITLE: Values = { page: 2, sort: 'title' };

const shownOf = (
  reading: Reading | undefined,
  values: Values = PAGE_1,
): ShownReading<Values, Reading> => ({
  reading,
  values,
  key: valuesKey(values),
});

const HELD = shownOf(readingOf(READY_STATUS, { current: 1, total: 3 }));
const LIVE_LOADING = readingOf(LOADING_STATUS, {
  current: 2,
  total: undefined,
});

describe('holdShownReading', () => {
  it('should show the live reading while nothing is shown yet', () => {
    const live = liveReadingOf(LIVE_LOADING, PAGE_2);

    expect(holdShownReading(undefined, live)).toEqual({
      shown: shownOf(LIVE_LOADING, PAGE_2),
      live: LIVE_LOADING,
      section: LIVE_LOADING,
      pending: false,
    });
  });

  it('should hold a ready reading, with its values and key, while the live one loads', () => {
    const held = holdShownReading(
      { shown: HELD },
      liveReadingOf(LIVE_LOADING, PAGE_2),
    );

    expect(held.shown).toBe(HELD);
    expect(held.live).toBe(LIVE_LOADING);
    expect(held.pending).toBe(true);
  });

  it('should hold a ready reading, as from the live values, while their own reload loads', () => {
    const reloading = readingOf(LOADING_STATUS, { current: 1, total: 3 });
    const held = holdShownReading(
      { shown: HELD },
      liveReadingOf(reloading, PAGE_1),
    );

    expect(held.shown).toBe(HELD);
    expect(held.pending).toBe(true);
  });

  it.each([
    { name: 'ready', status: READY_STATUS },
    { name: 'empty', status: EMPTY_STATUS },
    { name: 'failed', status: FAILED_STATUS },
  ])('should show the live reading once it is $name', ({ status }) => {
    const reading = readingOf(status, { current: 2, total: 3 });

    expect(holdShownReading({ shown: HELD }, liveReadingOf(reading, PAGE_2)))
      .toEqual({
        shown: shownOf(reading, PAGE_2),
        live: reading,
        section: reading,
        pending: false,
      });
  });

  it.each([
    {
      name: 'loading',
      reading: readingOf(LOADING_STATUS, { current: 1, total: 3 }),
    },
    { name: 'unread', reading: undefined },
    {
      name: 'empty',
      reading: readingOf(EMPTY_STATUS, { current: 1, total: 3 }),
    },
    {
      name: 'failed',
      reading: readingOf(FAILED_STATUS, { current: 1, total: 3 }),
    },
  ])(
    'should show a loading live reading over a shown one that is $name',
    ({ reading }) => {
      const held = holdShownReading(
        { shown: shownOf(reading) },
        liveReadingOf(LIVE_LOADING, PAGE_2),
      );

      expect(held.shown).toEqual(shownOf(LIVE_LOADING, PAGE_2));
      expect(held.pending).toBe(false);
    },
  );

  describe('no reading under the live key', () => {
    const unread = liveReadingOf(undefined, PAGE_2);

    it('should hold the ready reading shown, as while the live one loads', () => {
      const held = holdShownReading({ shown: HELD }, unread);

      expect(held.shown).toBe(HELD);
      expect(held.live).toBeUndefined();
      expect(held.pending).toBe(true);
    });

    it('should show the live values unread while nothing ready is shown', () => {
      expect(holdShownReading(undefined, unread)).toEqual({
        shown: shownOf(undefined, PAGE_2),
        live: undefined,
        section: undefined,
        pending: false,
      });
    });
  });

  describe('the section reading while held', () => {
    const sectionOf = (live: LiveReading<Values, Reading>) =>
      holdShownReading({ shown: HELD }, live).section;

    it('should give the held status under the live page, with the held total when only the page changed', () => {
      expect(sectionOf(liveReadingOf(LIVE_LOADING, PAGE_2))).toEqual({
        status: READY_STATUS,
        pages: { current: 2, total: 3 },
      });
    });

    it('should leave the total unknown when more than the page changed', () => {
      expect(sectionOf(liveReadingOf(LIVE_LOADING, PAGE_2_BY_TITLE))).toEqual({
        status: READY_STATUS,
        pages: { current: 2, total: undefined },
      });
    });

    it('should take the live page once the live reading knows it', () => {
      const clamped = readingOf(LOADING_STATUS, {
        current: 1,
        total: undefined,
      });

      expect(sectionOf(liveReadingOf(clamped, PAGE_2))).toEqual({
        status: READY_STATUS,
        pages: { current: 1, total: 3 },
      });
    });

    it('should take the live total once the live reading knows it', () => {
      const counted = readingOf(LOADING_STATUS, { current: 2, total: 5 });

      expect(sectionOf(liveReadingOf(counted, PAGE_2_BY_TITLE))).toEqual({
        status: READY_STATUS,
        pages: { current: 2, total: 5 },
      });
    });
  });
});
