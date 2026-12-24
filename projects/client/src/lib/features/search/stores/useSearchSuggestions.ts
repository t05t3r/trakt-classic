import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { InfiniteQuery } from '$lib/features/query/models/InfiniteQuery.ts';
import { toSectionStatus } from '$lib/features/query/toSectionStatus.ts';
import { useInfiniteQuery, useQuery } from '$lib/features/query/useQuery.ts';
import type { ListsType } from '$lib/requests/models/ListsType.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import type { PersonSummary } from '$lib/requests/models/PersonSummary.ts';
import type {
  MediaSearchType,
  SearchType,
} from '$lib/requests/models/SearchType.ts';
import { toPaginatedMeta } from '$lib/requests/models/toPaginatedMeta.ts';
import { popularListsQuery } from '$lib/requests/queries/lists/popularListsQuery.ts';
import { peopleThisMonthQuery } from '$lib/requests/queries/people/peopleThisMonthQuery.ts';
import { searchListsQuery } from '$lib/requests/queries/search/searchListsQuery.ts';
import { searchMediaQuery } from '$lib/requests/queries/search/searchMediaQuery.ts';
import { searchPeopleQuery } from '$lib/requests/queries/search/searchPeopleQuery.ts';
import { searchTrendingQuery } from '$lib/requests/queries/search/searchTrendingQuery.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { debounceAfterFirst } from '$lib/utils/store/debounceAfterFirst.ts';
import { time } from '$lib/utils/timing/time.ts';
import {
  combineLatest,
  distinctUntilChanged,
  identity,
  map,
  type Observable,
  switchMap,
} from 'rxjs';
import {
  mapToSearchSuggestion,
  type SuggestionHit,
} from '../_internal/mapToSearchSuggestion.ts';
import { toUpcomingBirthdays } from '../_internal/toUpcomingBirthdays.ts';
import type { SearchSuggestion } from '../SearchSuggestion.ts';
import { toReadTerm } from '../toReadTerm.ts';
import { useSearchType } from './useSearchType.ts';

const TERM_DEBOUNCE_MS = time.seconds(0.25);
const FIRST_FIVE = { page: 1, limit: 5 };

export type SuggestionsValues = Readonly<{
  type: SearchType;
  // Empty under the 2-character floor, which reads the type's empty panel.
  term: string;
}>;

export type SuggestionsSection = Readonly<{
  source: 'results' | 'trending' | 'birthdays' | ListsType;
  status: SectionStatus<ReadonlyArray<SearchSuggestion>>;
  // How many hits the term has in all; the results alone have one.
  count?: number;
}>;

// One section, or the two list columns.
export type SuggestionsReading = ReadonlyArray<SuggestionsSection>;

type SectionRead = Observable<SuggestionsSection>;

const toPersonHit = (person: PersonSummary): SuggestionHit => ({
  type: 'person',
  person,
});

const toListHit = (list: MediaListSummary): SuggestionHit => ({
  type: 'list',
  list,
});

function toRows(
  hits: ReadonlyArray<SuggestionHit>,
): ReadonlyArray<SearchSuggestion> {
  const today = new Date();

  return hits
    .map((hit) => mapToSearchSuggestion(hit, today))
    .filter((row) => row !== undefined);
}

function toBirthdayRows(
  people: ReadonlyArray<PersonSummary>,
): ReadonlyArray<SearchSuggestion> {
  const today = new Date();

  return toUpcomingBirthdays({ people, today, limit: FIRST_FIVE.limit })
    .map((person) => {
      const row = mapToSearchSuggestion(toPersonHit(person), today);
      return row && { ...row, birthday: person.birthday ?? undefined };
    })
    .filter((row) => row !== undefined);
}

function readPage<E>(
  query: InfiniteQuery<E>,
  toHit: (entry: E) => SuggestionHit,
): Observable<Pick<SuggestionsSection, 'status' | 'count'>> {
  return useInfiniteQuery(query).pipe(
    map((result) => ({
      status: toSectionStatus({
        result,
        select: ({ pages }) => toRows((pages.at(0)?.entries ?? []).map(toHit)),
        isEmpty,
      }),
      count: toPaginatedMeta(result.data?.pages.at(0)?.page)?.itemCount,
    })),
  );
}

function readHits({ type, term }: SuggestionsValues) {
  const params = { query: term, ...FIRST_FIVE };

  switch (type) {
    case 'people':
      return readPage(searchPeopleQuery(params), toPersonHit);
    case 'lists':
      return readPage(searchListsQuery(params), toListHit);
    default:
      return readPage(searchMediaQuery({ ...params, type }), identity);
  }
}

const readResults = (values: SuggestionsValues): SectionRead =>
  readHits(values).pipe(map((page) => ({ source: 'results', ...page })));

const readTrending = (type: MediaSearchType): SectionRead =>
  useQuery(searchTrendingQuery({ type, limit: FIRST_FIVE.limit })).pipe(
    map((result) => ({
      source: 'trending',
      status: toSectionStatus({ result, select: toRows, isEmpty }),
    })),
  );

const readBirthdays = (): SectionRead =>
  useQuery(peopleThisMonthQuery()).pipe(
    map((result) => ({
      source: 'birthdays',
      status: toSectionStatus({ result, select: toBirthdayRows, isEmpty }),
    })),
  );

const readPopular = (type: ListsType): SectionRead =>
  readPage(popularListsQuery({ type, ...FIRST_FIVE }), toListHit).pipe(
    map(({ status }) => ({ source: type, status })),
  );

function readSections(
  values: SuggestionsValues,
): ReadonlyArray<SectionRead> {
  if (values.term) return [readResults(values)];

  switch (values.type) {
    case 'people':
      return [readBirthdays()];
    case 'lists':
      return [readPopular('personal'), readPopular('official')];
    default:
      return [readTrending(values.type)];
  }
}

export function useSearchSuggestions(term: Observable<string>): {
  values: Observable<SuggestionsValues>;
  // Built once per values, as ListReader does.
  read(values: SuggestionsValues): Observable<SuggestionsReading>;
} {
  const { type } = useSearchType();

  return {
    // The debounce restarts with the type, so a picked type reads the newest term at once.
    values: type.pipe(
      switchMap((type) =>
        term.pipe(
          debounceAfterFirst(TERM_DEBOUNCE_MS),
          map(toReadTerm),
          distinctUntilChanged(),
          map((term) => ({ type, term })),
        )
      ),
    ),
    read: (values) => combineLatest(readSections(values)),
  };
}
