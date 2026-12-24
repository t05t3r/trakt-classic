import type { SortParam } from '$lib/features/view-params/stores/useSortParam.ts';
import { toKnownTime } from '$lib/utils/date/toKnownTime.ts';
import { sortByValue } from '$lib/utils/sort/sortByValue.ts';
import type { ProgressListEntry } from '../ProgressReading.ts';
import type { ProgressSortBy, ProgressView } from '../PROGRESS_SORTS.ts';

type ProgressRowSort = SortParam<ProgressSortBy<ProgressView>>;

type SortProgressRowsParams = {
  rows: ReadonlyArray<ProgressListEntry>;
  // Its direction is the one on screen, not the URL's.
  sort: ProgressRowSort;
};

const LEADING_ARTICLE = /^(the|an?) /i;

const toFinite = (value: number) => Number.isFinite(value) ? value : null;

function toSortValue(
  row: ProgressListEntry,
  by: ProgressRowSort['by'],
): number | string | null {
  switch (by) {
    case 'added':
      return toKnownTime(row.lastWatchedAt);
    case 'title':
      return row.show.title.replace(LEADING_ARTICLE, '');
    case 'released':
      return toKnownTime(row.show.lastAiredAt);
    case 'premiered':
      return toKnownTime(row.show.airDate);
    case 'popularity':
      return toFinite(row.show.votes);
    case 'episodes':
      return toFinite(row.total - row.completed);
    case 'time':
      return toFinite(row.minutesLeft);
    case 'plays':
      return toFinite(row.plays);
    case 'runtime':
      return toFinite(row.show.runtime);
    case 'hidden':
      return toKnownTime(row.hiddenAt);
  }
}

export function sortProgressRows(
  { rows, sort }: SortProgressRowsParams,
): ReadonlyArray<ProgressListEntry> {
  return sortByValue({ items: rows, sort, valueOf: toSortValue });
}
