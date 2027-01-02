import type { SearchType } from '$lib/requests/models/SearchType.ts';
import { PEOPLE_THIS_MONTH_URL } from '$mocks/data/people/PEOPLE_THIS_MONTH_URL.ts';
import { HUGH_GRANT_RESPONSE } from '$mocks/data/search/HUGH_GRANT_RESPONSE.ts';
import { SEARCH_URL } from '$mocks/data/search/SEARCH_URL.ts';
import { ListSearchResponseMock } from '$mocks/data/search/response/ListSearchResponseMock.ts';
import { PersonSearchResponseMock } from '$mocks/data/search/response/PersonSearchResponseMock.ts';
import { SearchHereticResponseMock } from '$mocks/data/search/response/SearchHereticResponseMock.ts';
import { SearchSiloResponseMock } from '$mocks/data/search/response/SearchSiloResponseMock.ts';
import { fixNow } from '$test/beds/date/fixNow.ts';
import { kindsOf } from '$test/beds/query/kindsOf.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { BehaviorSubject, concatMap } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  type SuggestionsReading,
  type SuggestionsValues,
  useSearchSuggestions,
} from './useSearchSuggestions.ts';
import { useSearchType } from './useSearchType.ts';

const DEBOUNCE = 250;

const readOf = (values: SuggestionsValues) =>
  useSearchSuggestions(valueObservable('')).read(values);

const isSettled = (reading: SuggestionsReading) =>
  reading.every(({ status }) => status.kind !== 'loading');

const settledRead = (values: SuggestionsValues) =>
  runQuery({ factory: () => readOf(values), waitFor: isSettled });

// Each section's source with the titles of its rows, or its status when it shows none.
const shownOf = (reading: SuggestionsReading) =>
  reading.map(({ source, status }) => [
    source,
    status.kind === 'ready'
      ? status.data.map(({ title }) => title)
      : status.kind,
  ]);

describe('store: useSearchSuggestions', () => {
  describe('the values', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    async function renderValues(typed: string) {
      const term = new BehaviorSubject(typed);
      const { values, setType } = await renderStore(() => ({
        ...useSearchSuggestions(term),
        ...useSearchType(),
      }));
      vi.useFakeTimers();

      return { term, setType, seen: collectStates(values) };
    }

    it('should give the term the field holds at once, trimmed', async () => {
      const { seen } = await renderValues(' silo ');

      expect(seen).toEqual([{ type: 'media', term: 'silo' }]);
    });

    it('should give a typed term once 250 ms have passed since the last keystroke', async () => {
      const { term, seen } = await renderValues('');

      term.next('sil');
      vi.advanceTimersByTime(DEBOUNCE - 1);
      term.next('silo');
      vi.advanceTimersByTime(DEBOUNCE - 1);
      expect(seen).toEqual([{ type: 'media', term: '' }]);

      vi.advanceTimersByTime(1);
      expect(seen).toEqual([
        { type: 'media', term: '' },
        { type: 'media', term: 'silo' },
      ]);
    });

    it('should give the newest term at once on a type picked within the 250 ms', async () => {
      const { term, setType, seen } = await renderValues('');

      term.next('silo');
      setType('shows');
      vi.advanceTimersByTime(DEBOUNCE);

      expect(seen).toEqual([
        { type: 'media', term: '' },
        { type: 'shows', term: 'silo' },
      ]);
    });

    it('should give no term under 2 characters, and nothing new while it stays there', async () => {
      const { term, seen } = await renderValues('silo');

      ['x', ' y ', ''].forEach((typed) => {
        term.next(typed);
        vi.advanceTimersByTime(DEBOUNCE);
      });

      expect(seen).toEqual([
        { type: 'media', term: 'silo' },
        { type: 'media', term: '' },
      ]);
    });
  });

  describe('a term', () => {
    it.each(
      [
        {
          type: 'media',
          path: '/search/movie,show',
          body: [...SearchHereticResponseMock, ...SearchSiloResponseMock],
          titles: ['Heretic', 'Silo'],
        },
        {
          type: 'shows',
          path: '/search/show',
          body: SearchSiloResponseMock,
          titles: ['Silo'],
        },
        {
          type: 'movies',
          path: '/search/movie',
          body: SearchHereticResponseMock,
          titles: ['Heretic'],
        },
        {
          type: 'people',
          path: '/search/person',
          body: PersonSearchResponseMock,
          titles: ['Hugh Grant'],
        },
        {
          type: 'lists',
          path: '/search/list',
          body: ListSearchResponseMock,
          titles: ['Digitally Released Series', 'Heretic Collection'],
        },
      ] as const,
    )(
      'should read the results of $type alone, with their count',
      async ({ type, path, body, titles }) => {
        servePaged({ url: SEARCH_URL, body, pageCount: 9, itemCount: 42 });
        const readings: SuggestionsReading[] = [];

        const requests = await captureRequests(async () => {
          readings.push(await settledRead({ type, term: 'silo' }));
        }, { pathIncludes: '/search/' });

        expect(requests.map(decodeURIComponent)).toEqual([`GET ${path}`]);
        expect(readings.map(shownOf)).toEqual([[['results', titles]]]);
        expect(readings.at(0)?.at(0)?.count).toBe(42);
      },
    );

    it('should ask for the first five hits', async () => {
      const searches = recordSearches(SEARCH_URL, []);

      await settledRead({ type: 'shows', term: 'silo' });

      expect(searches.map((search) => Object.fromEntries(search))).toEqual([
        expect.objectContaining({ query: 'silo', page: '1', limit: '5' }),
      ]);
    });

    it('should read empty with no hit', async () => {
      const reading = await settledRead({ type: 'media', term: 'silo' });

      expect(shownOf(reading)).toEqual([['results', 'empty']]);
    });

    it('should read loading, then failed, and load again on a retry', async () => {
      failOnce(SEARCH_URL);
      const status = await renderStore(() =>
        readOf({ type: 'media', term: 'silo' }).pipe(
          concatMap((sections) => sections.map(({ status }) => status)),
        )
      );
      const kinds = kindsOf(status);

      const failed = await nextOf(status, 'error');
      failed.retry();
      await nextOf(status, 'empty');

      expect(kinds).toEqual(['loading', 'error', 'loading', 'empty']);
    });
  });

  describe('no term', () => {
    const readEmpty = (type: SearchType) => settledRead({ type, term: '' });

    it.each(
      [
        { type: 'media', titles: ['Heretic', 'Silo', 'The Matrix', 'Devs'] },
        { type: 'shows', titles: ['Silo', 'Devs'] },
        { type: 'movies', titles: ['Heretic', 'The Matrix'] },
      ] as const,
    )('should read the most searched of $type', async ({ type, titles }) => {
      const reading = await readEmpty(type);

      expect(shownOf(reading)).toEqual([
        ['trending', titles],
      ]);
      expect(reading.at(0)?.count).toBeUndefined();
    });

    it('should read the popular personal and official lists side by side', async () => {
      const requests = await captureRequests(
        async () => {
          const reading = await readEmpty('lists');
          expect(reading.map(({ source }) => source))
            .toEqual(['personal', 'official']);
        },
        { pathIncludes: '/lists/' },
      );

      expect(requests.toSorted()).toEqual([
        'GET /lists/popular/official',
        'GET /lists/popular/personal',
      ]);
    });

    it('should read the people whose birthday is still to come this month, each with it', async () => {
      fixNow(new Date(2026, 8, 10));

      const reading = await readEmpty('people');
      const status = reading.at(0)?.status;

      expect(reading.map(({ source }) => source)).toEqual(['birthdays']);
      expect(status?.kind === 'ready' && status.data).toEqual([
        expect.objectContaining({
          kind: 'person',
          birthday: new Date(1950, 8, 22),
        }),
      ]);
    });

    it('should read the first five of the birthdays still to come', async () => {
      fixNow(new Date(2026, 8, 10));
      servePaged({
        url: PEOPLE_THIS_MONTH_URL,
        body: [16, 15, 14, 13, 12, 11].map((day) => ({
          ...HUGH_GRANT_RESPONSE,
          name: `Born on ${day}`,
          birthday: `1960-09-${day}`,
        })),
      });

      expect(shownOf(await readEmpty('people'))).toEqual([
        ['birthdays', [11, 12, 13, 14, 15].map((day) => `Born on ${day}`)],
      ]);
    });

    it('should read the birthdays as empty once none is left this month', async () => {
      fixNow(new Date(2026, 9, 1));

      expect(shownOf(await readEmpty('people'))).toEqual([
        ['birthdays', 'empty'],
      ]);
    });
  });
});
