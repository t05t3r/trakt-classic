import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type {
  SuggestionsReading,
  SuggestionsSection,
  SuggestionsValues,
} from '$lib/features/search/stores/useSearchSuggestions.ts';
import { liveReadingOf } from '$test/beds/lists/liveReadingOf.ts';
import { EMPTY_STATUS } from '$test/beds/status/EMPTY_STATUS.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { describe, expect, it } from 'vitest';
import { holdSuggestions } from './holdSuggestions.ts';

const SILO: SuggestionsValues = { type: 'shows', term: 'silo' };
const LISTS: SuggestionsValues = { type: 'lists', term: '' };

const READY: SuggestionsSection['status'] = {
  kind: 'ready',
  data: [{
    key: 'show-180770',
    kind: 'show',
    href: '/shows/silo',
    title: 'Silo',
    image: undefined,
    chips: [],
  }],
};

const resultsOf = (
  status: SuggestionsSection['status'],
): SuggestionsReading => [{ source: 'results', status }];

const columnsOf = (
  personal: SuggestionsSection['status'],
  official: SuggestionsSection['status'],
): SuggestionsReading => [
  { source: 'personal', status: personal },
  { source: 'official', status: official },
];

const show = (reading: SuggestionsReading | undefined, values = SILO) =>
  holdSuggestions(undefined, liveReadingOf(reading, values));

const SHOWN = show(resultsOf(READY));

describe('holdSuggestions', () => {
  it('should show the live reading, loading or not read yet, with nothing shown before', () => {
    const loading = liveReadingOf(resultsOf(LOADING_STATUS), SILO);
    const unread = liveReadingOf<SuggestionsValues, SuggestionsReading>(
      undefined,
      SILO,
    );

    expect(holdSuggestions(undefined, loading)).toEqual({
      reading: loading.live,
      values: SILO,
      pending: false,
      landedKey: undefined,
    });
    expect(holdSuggestions(undefined, unread)).toEqual({
      reading: undefined,
      values: SILO,
      pending: false,
      landedKey: undefined,
    });
  });

  it.each<{ name: string; values: SuggestionsValues }>([
    { name: 'a new term', values: { type: 'shows', term: 'silos' } },
    { name: 'another type', values: { type: 'movies', term: 'silo' } },
    { name: 'a term under the floor', values: { type: 'shows', term: '' } },
  ])(
    'should keep the reading shown, with its own type and term, while $name loads',
    ({ values }) => {
      [undefined, resultsOf(LOADING_STATUS)].forEach((live) => {
        expect(holdSuggestions(SHOWN, liveReadingOf(live, values)))
          .toEqual({ ...SHOWN, pending: true });
      });
    },
  );

  it('should keep a reading through more than one new term', () => {
    const next = (term: string) =>
      liveReadingOf(resultsOf(LOADING_STATUS), { ...SILO, term });

    const held = holdSuggestions(SHOWN, next('silos'));

    expect(holdSuggestions(held, next('silosa')))
      .toEqual({ ...SHOWN, pending: true });
  });

  it('should keep a reading with no hit', () => {
    const empty = show(resultsOf(EMPTY_STATUS));

    expect(holdSuggestions(empty, liveReadingOf(undefined, LISTS)))
      .toEqual({ ...empty, pending: true });
  });

  it('should keep two list columns while one of them has a row', () => {
    const lists = show(columnsOf(READY, EMPTY_STATUS), LISTS);

    expect(holdSuggestions(lists, liveReadingOf(undefined, SILO)))
      .toEqual({ ...lists, pending: true });
  });

  it.each<{ name: string; reading: SuggestionsReading }>([
    {
      name: 'birthdays',
      reading: [{ source: 'birthdays', status: EMPTY_STATUS }],
    },
    {
      name: 'most searched titles',
      reading: [{ source: 'trending', status: EMPTY_STATUS }],
    },
    {
      name: 'list in either column',
      reading: columnsOf(EMPTY_STATUS, EMPTY_STATUS),
    },
  ])(
    'should not keep a reading with no $name, which shows nothing',
    ({ reading }) => {
      const shown = show(reading, LISTS);
      const live = liveReadingOf(resultsOf(LOADING_STATUS), SILO);

      expect(holdSuggestions(shown, live)).toEqual({
        reading: live.live,
        values: SILO,
        pending: false,
        landedKey: shown.landedKey,
      });
    },
  );

  it.each([
    { name: 'ready', status: READY },
    { name: 'empty', status: EMPTY_STATUS },
    { name: 'failed', status: FAILED_STATUS },
  ])('should show the live reading once it is $name', ({ status }) => {
    const live = liveReadingOf(resultsOf(status), { ...SILO, term: 'silos' });

    expect(holdSuggestions(SHOWN, live)).toEqual({
      reading: live.live,
      values: live.values,
      pending: false,
      landedKey: live.key,
    });
  });

  it('should keep the reading shown until both columns have landed', () => {
    const live = (official: SuggestionsSection['status']) =>
      liveReadingOf(columnsOf(READY, official), LISTS);

    expect(holdSuggestions(SHOWN, live(LOADING_STATUS)))
      .toEqual({ ...SHOWN, pending: true });
    expect(holdSuggestions(SHOWN, live(EMPTY_STATUS)))
      .toMatchObject({ values: LISTS, pending: false });
  });

  it.each([
    { name: 'the only section', reading: resultsOf(FAILED_STATUS) },
    { name: 'one of two columns', reading: columnsOf(READY, FAILED_STATUS) },
  ])(
    'should never keep a reading with $name failed, so a retry shows its loading',
    ({ reading }) => {
      const failed = show(reading, LISTS);
      const retried = liveReadingOf(
        columnsOf(READY, LOADING_STATUS),
        LISTS,
      );

      expect(holdSuggestions(failed, retried)).toEqual({
        reading: retried.live,
        values: LISTS,
        pending: false,
        landedKey: failed.landedKey,
      });
    },
  );

  it('should name the last reading that landed until the next one lands', () => {
    const failed = show(resultsOf(FAILED_STATUS));
    const next = { ...SILO, term: 'silos' };
    const loading = holdSuggestions(
      failed,
      liveReadingOf(resultsOf(LOADING_STATUS), next),
    );
    const landed = liveReadingOf(resultsOf(READY), next);

    expect(failed.landedKey).toBe(liveReadingOf(undefined, SILO).key);
    expect(loading).toMatchObject({
      values: next,
      landedKey: failed.landedKey,
    });
    expect(holdSuggestions(loading, landed).landedKey).toBe(landed.key);
  });

  it('should not keep a reading that was still loading', () => {
    const live = liveReadingOf(resultsOf(LOADING_STATUS), LISTS);

    expect(holdSuggestions(show(resultsOf(LOADING_STATUS)), live))
      .toMatchObject({ values: LISTS, pending: false });
  });
});
