import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type {
  NeverEmptyStatus,
  SectionStatus,
} from '$lib/components/feedback/SectionStatus.ts';
import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { countWatched } from '$lib/features/media-actions/countWatched.ts';
import { toFailedStatus } from '$lib/features/query/toFailedStatus.ts';
import { toSectionStatus } from '$lib/features/query/toSectionStatus.ts';
import {
  type Tagged,
  useTaggedQuery,
} from '$lib/features/query/useTaggedQuery.ts';
import type { WatchedCount } from '$lib/models/WatchedCount.ts';
import type { Person } from '$lib/requests/models/Person.ts';
import type { PersonCredits } from '$lib/requests/models/PersonCredits.ts';
import { personKnownForQuery } from '$lib/requests/queries/people/personKnownForQuery.ts';
import { personMovieCreditsQuery } from '$lib/requests/queries/people/personMovieCreditsQuery.ts';
import { personShowCreditsQuery } from '$lib/requests/queries/people/personShowCreditsQuery.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { multicast } from '$lib/utils/store/multicast.ts';
import {
  combineLatest,
  distinctUntilChanged,
  map,
  type Observable,
} from 'rxjs';
import { type CreditPeriod, toCreditPeriods } from '../creditPeriods.ts';
import { type CreditBook, toCreditBook } from '../toCreditBook.ts';
import { type KnownForTitle, toKnownForTitles } from '../toKnownForTitles.ts';

type CreditedPerson = Pick<Person, 'slug' | 'department'>;

// The total alone while the watch history loads, and no total while the credits do.
export type WatchedFigure =
  | Readonly<{ kind: 'loading'; total?: number }>
  | Readonly<{ kind: 'ready' }> & WatchedCount;

type CreditsRead = Readonly<{
  slug: string;
  credits: SectionStatus<CreditBook>;
}>;

type JoinedRead = Readonly<{
  credits: SectionStatus<CreditBook>;
  // The keys of the titles the person is known for.
  keys: NeverEmptyStatus<ReadonlyArray<string> | null>;
}>;

// An answer for the person moved away from reads as loading.
function toStatusFor<T>(
  slug: string,
  { read, result }: Tagged<string, T>,
): NeverEmptyStatus<T> {
  return read === slug ? toSectionStatus({ result }) : LOADING_STATUS;
}

function toBookStatus(
  [{ slug, department }, movieRead, showRead]: [
    CreditedPerson,
    Tagged<string, PersonCredits>,
    Tagged<string, PersonCredits>,
  ],
): SectionStatus<CreditBook> {
  const movies = toStatusFor(slug, movieRead);
  const shows = toStatusFor(slug, showRead);
  const failed = toFailedStatus([movies, shows]);
  if (failed) return failed;
  if (movies.kind !== 'ready' || shows.kind !== 'ready') return LOADING_STATUS;

  const book = toCreditBook({
    movies: movies.data,
    shows: shows.data,
    department,
  });

  return isEmpty(book.departments)
    ? { kind: 'empty' }
    : { kind: 'ready', data: book };
}

function toKnownForStatus(
  { credits, keys }: JoinedRead,
): SectionStatus<ReadonlyArray<KnownForTitle>> {
  // The credits hold the titles, so with none there is nothing to show or retry here.
  if (credits.kind === 'error' || credits.kind === 'empty') {
    return { kind: 'empty' };
  }
  if (keys.kind === 'error') return keys;
  if (credits.kind === 'loading' || keys.kind === 'loading') {
    return LOADING_STATUS;
  }

  const titles = toKnownForTitles({ book: credits.data, knownFor: keys.data });

  return isEmpty(titles) ? { kind: 'empty' } : { kind: 'ready', data: titles };
}

function toPeriods(
  [{ credits, keys }, history]: [JoinedRead, NeverEmptyStatus<UserHistory>],
): ReadonlyArray<CreditPeriod> | undefined {
  if (credits.kind !== 'ready') return undefined;

  return toCreditPeriods({
    credits: credits.data.own?.credits ?? [],
    knownFor: keys.kind === 'ready' ? keys.data : undefined,
    history: history.kind === 'ready' ? history.data : undefined,
  });
}

function toWatchedFigure(
  [{ credits }, history]: [CreditsRead, NeverEmptyStatus<UserHistory>],
): WatchedFigure | undefined {
  if (history.kind === 'error') return undefined;
  if (credits.kind === 'loading') return LOADING_STATUS;
  if (credits.kind !== 'ready') return undefined;

  const targets = (credits.data.own?.credits ?? []).map(({ media }) => media);
  const total = targets.length;
  if (history.kind === 'loading') return { kind: 'loading', total };

  return {
    kind: 'ready',
    total,
    watched: countWatched({ targets, history: history.data }),
  };
}

export function usePersonCredits(person$: Observable<CreditedPerson>): {
  // Empty for a person with no credits.
  credits: Observable<SectionStatus<CreditBook>>;
  // Undefined until the credits are known.
  periods: Observable<ReadonlyArray<CreditPeriod> | undefined>;
  // Undefined for no box.
  watched: Observable<WatchedFigure | undefined>;
  knownFor: Observable<SectionStatus<ReadonlyArray<KnownForTitle>>>;
} {
  const { historyStatus } = useUser();
  const slug$ = person$.pipe(map(({ slug }) => slug), distinctUntilChanged());

  // Shared, so the book is built once for every reader.
  const read = combineLatest([
    person$,
    useTaggedQuery(slug$, (slug) => personMovieCreditsQuery({ slug })),
    useTaggedQuery(slug$, (slug) => personShowCreditsQuery({ slug })),
  ]).pipe(
    map((reads): CreditsRead => ({
      slug: reads[0].slug,
      credits: toBookStatus(reads),
    })),
    multicast(),
  );
  const joined = combineLatest([
    read,
    useTaggedQuery(slug$, (slug) => personKnownForQuery({ slug })),
  ]).pipe(
    map(([{ slug, credits }, knownFor]): JoinedRead => ({
      credits,
      keys: toStatusFor(slug, knownFor),
    })),
    multicast(),
  );

  return {
    credits: read.pipe(map(({ credits }) => credits)),
    periods: combineLatest([joined, historyStatus]).pipe(map(toPeriods)),
    watched: combineLatest([read, historyStatus]).pipe(map(toWatchedFigure)),
    knownFor: joined.pipe(map(toKnownForStatus)),
  };
}
