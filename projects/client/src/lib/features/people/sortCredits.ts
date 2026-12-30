import type { SortParam } from '$lib/features/view-params/stores/useSortParam.ts';
import type { PersonCredit } from '$lib/requests/models/PersonCredits.ts';
import { nonNegativeFinite } from '$lib/utils/number/nonNegativeFinite.ts';
import { sortByValue } from '$lib/utils/sort/sortByValue.ts';
import type { CreditSortBy } from './CREDIT_SORT.ts';

type SortCreditsParams = {
  credits: ReadonlyArray<PersonCredit>;
  sort: SortParam<CreditSortBy>;
};

const VALUES: Readonly<
  Record<CreditSortBy, (credit: PersonCredit) => number | string | null>
> = {
  // Finite, so a credit with no year is the newest, not one with no value.
  released: ({ media }) => media.year ?? Number.MAX_SAFE_INTEGER,
  title: ({ media }) => media.title,
  runtime: ({ media }) => nonNegativeFinite(media.runtime) || null,
  episodes: ({ episodeCount }) => episodeCount ?? null,
  percentage: ({ media }) => media.rating || null,
  votes: ({ media }) => media.votes,
};

export function sortCredits(
  { credits, sort }: SortCreditsParams,
): ReadonlyArray<PersonCredit> {
  const byRelease = sortByValue({
    items: credits,
    sort: { by: 'released', how: sort.how },
    valueOf: VALUES.released,
    tieOf: ({ media }) => media.airDate.getTime(),
  });
  if (sort.by === 'released') return byRelease;

  return sortByValue({
    items: byRelease,
    sort,
    valueOf: (credit, by) => VALUES[by](credit),
  });
}
