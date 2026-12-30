import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import { countWatched } from '$lib/features/media-actions/countWatched.ts';
import type { PersonCredit } from '$lib/requests/models/PersonCredits.ts';
import { isSelfCredit } from './isSelfCredit.ts';
import { toKnownForCredits } from './toKnownForCredits.ts';
import { toRole } from './toRole.ts';

export type CreditPeriod = Readonly<{
  // The period's first year.
  start: number;
  count: number;
  // Undefined while the watch history is not known.
  watched: number | undefined;
  // The role the person is best known for in it.
  hint: string | undefined;
}>;

type CreditPeriodsParams = {
  credits: ReadonlyArray<PersonCredit>;
  // The keys of the titles the person is known for.
  knownFor?: ReadonlyArray<string> | Nil;
  history?: UserHistory;
};

// A period in the URL is its first year, as text; none is empty.
export const NO_PERIOD = '';

const PERIOD_YEARS = 5;
const MAX_PERIODS = 10;

// By the calendar: the hue of 2000, then of each period after it, over 40 years.
const HUES = [
  'pink',
  'red',
  'orange',
  'yellow',
  'green',
  'light-blue',
  'blue',
  'purple',
];

export function toPeriodStart(year: number): number {
  return Math.floor(year / PERIOD_YEARS) * PERIOD_YEARS;
}

export function toPeriodValue(year: number): string {
  return String(toPeriodStart(year));
}

export function toPeriodEnd(year: number): number {
  return toPeriodStart(year) + PERIOD_YEARS - 1;
}

// Inline style: the period's bright colour and its dim one.
export function toPeriodColors(year: number): string {
  const hue = HUES.at(toPeriodStart(year) / PERIOD_YEARS % HUES.length);
  const color = `--person-color-period-${hue}`;

  return `--period-color: var(${color}); --period-color-dim: var(${color}-dim)`;
}

function toHint(
  credits: ReadonlyArray<PersonCredit>,
  knownFor: ReadonlyArray<string> | Nil,
): string | undefined {
  return toKnownForCredits({ credits, knownFor })
    .filter((credit) => !isSelfCredit(credit))
    .map((credit) => toRole([credit]))
    .find((role) => role !== undefined);
}

// From the newest period with a credit down to the first empty one.
export function toCreditPeriods(
  { credits, knownFor, history }: CreditPeriodsParams,
): ReadonlyArray<CreditPeriod> {
  const byStart = Map.groupBy(
    credits,
    ({ media }) => media.year == null ? undefined : toPeriodStart(media.year),
  );
  const periods = [...byStart]
    .flatMap(([start, shown]) => start === undefined ? [] : [{ start, shown }])
    .toSorted((left, right) => right.start - left.start);
  const newest = periods.at(0)?.start;

  // The first gap ends the run: past it, no start is where its place puts it.
  return periods
    .filter(({ start }, index) => start + index * PERIOD_YEARS === newest)
    .slice(0, MAX_PERIODS)
    .map(({ start, shown }) => ({
      start,
      count: shown.length,
      watched: history &&
        countWatched({ targets: shown.map(({ media }) => media), history }),
      hint: toHint(shown, knownFor),
    }));
}
