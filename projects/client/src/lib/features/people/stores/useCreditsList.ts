import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type {
  NeverEmptyStatus,
  SectionStatus,
} from '$lib/components/feedback/SectionStatus.ts';
import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { applyEye } from '$lib/features/filters/applyEye.ts';
import {
  type EyeReading,
  useEyeJudge,
} from '$lib/features/filters/stores/useEyeJudge.ts';
import { countWatched } from '$lib/features/media-actions/countWatched.ts';
import {
  type FavoritedInput,
  toFavoritedInput,
} from '$lib/features/media-card/toFavoritedInput.ts';
import {
  type MediaCard,
  toMediaCard,
} from '$lib/features/media-card/toMediaCard.ts';
import type { SortParam } from '$lib/features/view-params/stores/useSortParam.ts';
import type { MediaType } from '$lib/requests/models/MediaType.ts';
import type { PersonCredit } from '$lib/requests/models/PersonCredits.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { multicast } from '$lib/utils/store/multicast.ts';
import { matchesTerm } from '$lib/utils/string/matchesTerm.ts';
import { combineLatest, map, type Observable } from 'rxjs';
import type { CreditSortBy } from '../CREDIT_SORT.ts';
import { toPeriodStart } from '../creditPeriods.ts';
import { isSelfCredit } from '../isSelfCredit.ts';
import { sortCredits } from '../sortCredits.ts';
import type { CreditBook } from '../toCreditBook.ts';
import type { PersonParams } from './usePersonParams.ts';

type CardedCredit =
  & PersonCredit
  & Readonly<{ card: MediaCard<FavoritedInput['type']> }>;

export type CreditRow = CardedCredit & Readonly<{ isFaded: boolean }>;

export type CreditsReading = Readonly<{
  status: SectionStatus<ReadonlyArray<CreditRow>>;
  // Undefined for a list with no rows, and until the watch history is known.
  share: Readonly<{ watched: number; total: number }> | undefined;
  // Changes when the list goes back to its first step.
  resetOn: string;
}>;

// The picks are undefined until the credits are known.
type CreditFilters = Readonly<{
  department: string | undefined;
  type: MediaType | null;
  period: string | undefined;
  sort: SortParam<CreditSortBy>;
  term: string;
}>;

type SortedCredits = Readonly<{
  status: SectionStatus<ReadonlyArray<CardedCredit>>;
  resetOn: string;
}>;

type UseCreditsListParams = {
  credits: Observable<SectionStatus<CreditBook>>;
  params: Omit<PersonParams, 'origin'>;
};

function toSortedStatus(
  credits: SectionStatus<CreditBook>,
  { department, type, period, sort, term }: CreditFilters,
): SortedCredits['status'] {
  if (credits.kind !== 'ready') return credits;

  const picked = credits.data.departments.find(({ value }) =>
    value === department
  );
  // The picks land a pass after the credits they pick from.
  if (!picked || period === undefined) return LOADING_STATUS;

  const shown = picked.credits.filter(({ media }) =>
    (type === null || media.type === type) &&
    (period === '' ||
      (media.year != null && String(toPeriodStart(media.year)) === period)) &&
    matchesTerm(media.title, term)
  );

  return {
    kind: 'ready',
    data: sortCredits({ credits: shown, sort }).map((credit) => ({
      ...credit,
      card: toMediaCard(toFavoritedInput({ item: credit.media })),
    })),
  };
}

function toReading(
  [{ status, resetOn }, { judge }, history]: [
    SortedCredits,
    EyeReading<CardedCredit>,
    NeverEmptyStatus<UserHistory>,
  ],
): CreditsReading {
  const { status: eyed } = applyEye({ status, judge });
  if (eyed.kind !== 'ready') return { status: eyed, share: undefined, resetOn };
  if (isEmpty(eyed.data)) {
    return { status: { kind: 'empty' }, share: undefined, resetOn };
  }

  const rows = eyed.data.map(({ item, isFaded }) => ({ ...item, isFaded }));
  const share = history.kind === 'ready'
    ? {
      watched: countWatched({
        targets: rows.map(({ media }) => media),
        history: history.data,
      }),
      total: rows.length,
    }
    : undefined;

  return { status: { kind: 'ready', data: rows }, share, resetOn };
}

export function useCreditsList(
  { credits, params }: UseCreditsListParams,
): Observable<CreditsReading> {
  const { historyStatus } = useUser();
  const { department, display, period, sort, terms, eye } = params;

  const sorted = combineLatest([
    credits,
    department.pick,
    display.type,
    period.pick,
    sort.sort,
    terms.term,
  ]).pipe(
    map(([status, departmentPick, type, periodPick, sortBy, term]) => {
      const filters: CreditFilters = {
        department: departmentPick?.shown,
        type,
        period: periodPick?.shown,
        sort: sortBy,
        term,
      };

      return {
        status: toSortedStatus(status, filters),
        resetOn: [
          filters.department,
          type,
          filters.period,
          sortBy.by,
          sortBy.how,
          term,
        ].join(),
      };
    }),
  );

  // Sorted before the eye joins, so a fade or a mark sorts nothing again.
  return combineLatest([
    sorted,
    useEyeJudge<CardedCredit>(eye.states, { isSelf: isSelfCredit }),
    historyStatus,
  ]).pipe(map(toReading), multicast());
}
