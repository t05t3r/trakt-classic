import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
import { describe, expect, it } from 'vitest';
import {
  holdShownReading,
  type LiveReading,
  type ShownReading,
} from './holdShownReading.ts';

type Status = SectionStatus<ReadonlyArray<string>>;
type Pages = Readonly<{ current: number; total: number | undefined }>;
type Reading = Readonly<{ status: Status; pages: Pages }>;
type Values = Readonly<{ page: number; sort: string }>;

const readingOf = (status: Status, pages: Pages): Reading => ({
  status,
  pages,
});

const READY: Status = { kind: 'ready', data: ['Heretic'] };
const LOADING: Status = { kind: 'loading' };
const EMPTY: Status = { kind: 'empty' };
const ERROR: Status = { kind: 'error', retry: NOOP_FN };

const PAGE_1: Values = { page: 1, sort: 'added' };
const PAGE_2: Values = { page: 2, sort: 'added' };
const PAGE_2_BY_TITLE: Values = { page: 2, sort: 'title' };

const keyOf = (values: Values) => JSON.stringify(values);

const shownOf = (
  reading: Reading | undefined,
  values: Values = PAGE_1,
): ShownReading<Values, Reading> => ({
  reading,
  values,
  key: keyOf(values),
});

// The live values' own read, its reading under their key.
const liveOf = (
  reading: Reading | undefined,
  values: Values = PAGE_2,
): LiveReading<Values, Reading> => ({
  read: { reading, key: keyOf(values) },
  values,
  key: keyOf(values),
});

const HELD = shownOf(readingOf(READY, { current: 1, total: 3 }));
const LIVE_LOADING = readingOf(LOADING, { current: 2, total: undefined });

describe('holdShownReading', () => {
  it('should show the live reading while nothing is shown yet', () => {
    const live = liveOf(LIVE_LOADING);

    expect(holdShownReading(undefined, live)).toEqual({
      shown: shownOf(LIVE_LOADING, PAGE_2),
      live: LIVE_LOADING,
      section: LIVE_LOADING,
      pending: false,
      holdsOtherValues: false,
    });
  });

  it('should hold a ready reading, with its values and key, while the live one loads', () => {
    const held = holdShownReading(HELD, liveOf(LIVE_LOADING));

    expect(held.shown).toBe(HELD);
    expect(held.live).toBe(LIVE_LOADING);
    expect(held.pending).toBe(true);
    expect(held.holdsOtherValues).toBe(true);
  });

  it('should hold a ready reading, as from the live values, while their own reload loads', () => {
    const reloading = readingOf(LOADING, { current: 1, total: 3 });
    const held = holdShownReading(HELD, liveOf(reloading, PAGE_1));

    expect(held.shown).toBe(HELD);
    expect(held.pending).toBe(true);
    expect(held.holdsOtherValues).toBe(false);
  });

  it.each([
    { name: 'ready', status: READY },
    { name: 'empty', status: EMPTY },
    { name: 'failed', status: ERROR },
  ])('should show the live reading once it is $name', ({ status }) => {
    const reading = readingOf(status, { current: 2, total: 3 });

    expect(holdShownReading(HELD, liveOf(reading))).toEqual({
      shown: shownOf(reading, PAGE_2),
      live: reading,
      section: reading,
      pending: false,
      holdsOtherValues: false,
    });
  });

  it.each([
    { name: 'loading', reading: readingOf(LOADING, { current: 1, total: 3 }) },
    { name: 'unread', reading: undefined },
    { name: 'empty', reading: readingOf(EMPTY, { current: 1, total: 3 }) },
    { name: 'failed', reading: readingOf(ERROR, { current: 1, total: 3 }) },
  ])(
    'should show a loading live reading over a shown one that is $name',
    ({ reading }) => {
      const held = holdShownReading(shownOf(reading), liveOf(LIVE_LOADING));

      expect(held.shown).toEqual(shownOf(LIVE_LOADING, PAGE_2));
      expect(held.pending).toBe(false);
      expect(held.holdsOtherValues).toBe(false);
    },
  );

  describe('a reading read under other values', () => {
    const STALE = readingOf(READY, { current: 1, total: 3 });
    const stale: LiveReading<Values, Reading> = {
      read: { reading: STALE, key: keyOf(PAGE_1) },
      values: PAGE_2,
      key: keyOf(PAGE_2),
    };

    it('should hold the ready reading shown, as while the live one loads', () => {
      const held = holdShownReading(HELD, stale);

      expect(held.shown).toBe(HELD);
      expect(held.live).toBeUndefined();
      expect(held.pending).toBe(true);
      expect(held.holdsOtherValues).toBe(true);
    });

    it('should show the live values unread while nothing ready is shown', () => {
      expect(holdShownReading(undefined, stale)).toEqual({
        shown: shownOf(undefined, PAGE_2),
        live: undefined,
        section: undefined,
        pending: false,
        holdsOtherValues: false,
      });
    });
  });

  describe('the section reading while held', () => {
    const sectionOf = (live: LiveReading<Values, Reading>) =>
      holdShownReading(HELD, live).section;

    it('should give the held status under the live page, with the held total when only the page changed', () => {
      expect(sectionOf(liveOf(LIVE_LOADING))).toEqual({
        status: READY,
        pages: { current: 2, total: 3 },
      });
    });

    it('should leave the total unknown when more than the page changed', () => {
      expect(sectionOf(liveOf(LIVE_LOADING, PAGE_2_BY_TITLE))).toEqual({
        status: READY,
        pages: { current: 2, total: undefined },
      });
    });

    it('should take the live page once the live reading knows it', () => {
      const clamped = readingOf(LOADING, { current: 1, total: undefined });

      expect(sectionOf(liveOf(clamped))).toEqual({
        status: READY,
        pages: { current: 1, total: 3 },
      });
    });

    it('should take the live total once the live reading knows it', () => {
      const counted = readingOf(LOADING, { current: 2, total: 5 });

      expect(sectionOf(liveOf(counted, PAGE_2_BY_TITLE))).toEqual({
        status: READY,
        pages: { current: 2, total: 5 },
      });
    });
  });
});
