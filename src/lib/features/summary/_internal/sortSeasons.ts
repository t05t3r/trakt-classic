import type { SortParam } from '$lib/features/view-params/stores/useSortParam.ts';
import type { Season } from '$lib/requests/models/Season.ts';
import { toKnownTime } from '$lib/utils/date/toKnownTime.ts';
import { sortByValue } from '$lib/utils/sort/sortByValue.ts';
import { SEASONS_SORT } from './SEASONS_SORT.ts';

export type SeasonsSort = SortParam<
  (typeof SEASONS_SORT)['sorts'][number]['by']
>;

type SortSeasonsParams = {
  items: ReadonlyArray<Season>;
  sort: SeasonsSort;
};

function toSortValue(season: Season, by: SeasonsSort['by']): number | null {
  if (by === 'rating') return season.rating ?? null;
  if (by === 'number') return season.number;

  return toKnownTime(season.airDate);
}

export function sortSeasons(
  { items, sort }: SortSeasonsParams,
): ReadonlyArray<Season> {
  return sortByValue({
    items,
    sort,
    valueOf: toSortValue,
    tieOf: ({ number }) => number,
  });
}
