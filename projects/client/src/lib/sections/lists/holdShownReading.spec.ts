import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { ListItemsSectionReading } from '$lib/sections/lists/ListItemsSectionProps.ts';
import type { LiveReading } from '$lib/sections/lists/LiveReading.ts';
import { liveReadingOf } from '$test/beds/lists/liveReadingOf.ts';
import { pagedReadingOf } from '$test/beds/lists/pagedReadingOf.ts';
import { shownReadingOf } from '$test/beds/lists/shownReadingOf.ts';
import { EMPTY_STATUS } from '$test/beds/status/EMPTY_STATUS.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { READY_STATUS } from '$test/beds/status/READY_STATUS.ts';
import { describe, expect, it } from 'vitest';
import { holdShownReading } from './holdShownReading.ts';

type Reading = ListItemsSectionReading<string>;
type Values = Readonly<{ page: number; sort: string }>;

const PAGE_1: Values = { page: 1, sort: 'added' };
const PAGE_2: Values = { page: 2, sort: 'added' };
const PAGE_2_BY_TITLE: Values = { page: 2, sort: 'title' };

const HELD = shownReadingOf<Values, Reading>(
  pagedReadingOf({ status: READY_STATUS, current: 1, total: 3 }),
  PAGE_1,
);
const LIVE_LOADING = pagedReadingOf<string>({
  status: LOADING_STATUS,
  current: 2,
});

describe('holdShownReading', () => {
  it('should show the live reading while nothing is shown yet', () => {
    const live = liveReadingOf(LIVE_LOADING, PAGE_2);

    expect(holdShownReading(undefined, live)).toEqual({
      shown: shownReadingOf(LIVE_LOADING, PAGE_2),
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
    const reloading = pagedReadingOf({
      status: LOADING_STATUS,
      current: 1,
      total: 3,
    });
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
    const reading = pagedReadingOf({ status, current: 2, total: 3 });

    expect(holdShownReading({ shown: HELD }, liveReadingOf(reading, PAGE_2)))
      .toEqual({
        shown: shownReadingOf(reading, PAGE_2),
        live: reading,
        section: reading,
        pending: false,
      });
  });

  it.each([
    {
      name: 'loading',
      reading: pagedReadingOf({ status: LOADING_STATUS, current: 1, total: 3 }),
    },
    { name: 'unread', reading: undefined },
    {
      name: 'empty',
      reading: pagedReadingOf({ status: EMPTY_STATUS, current: 1, total: 3 }),
    },
    {
      name: 'failed',
      reading: pagedReadingOf({ status: FAILED_STATUS, current: 1, total: 3 }),
    },
  ])(
    'should show a loading live reading over a shown one that is $name',
    ({ reading }) => {
      const held = holdShownReading(
        { shown: shownReadingOf(reading, PAGE_1) },
        liveReadingOf(LIVE_LOADING, PAGE_2),
      );

      expect(held.shown).toEqual(shownReadingOf(LIVE_LOADING, PAGE_2));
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
        shown: shownReadingOf(undefined, PAGE_2),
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
      const clamped = pagedReadingOf<string>({
        status: LOADING_STATUS,
        current: 1,
      });

      expect(sectionOf(liveReadingOf(clamped, PAGE_2))).toEqual({
        status: READY_STATUS,
        pages: { current: 1, total: 3 },
      });
    });

    it('should take the live total once the live reading knows it', () => {
      const counted = pagedReadingOf<string>({
        status: LOADING_STATUS,
        current: 2,
        total: 5,
      });

      expect(sectionOf(liveReadingOf(counted, PAGE_2_BY_TITLE))).toEqual({
        status: READY_STATUS,
        pages: { current: 2, total: 5 },
      });
    });
  });
});
