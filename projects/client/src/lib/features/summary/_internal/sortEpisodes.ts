import type { SortParam } from '$lib/features/view-params/stores/useSortParam.ts';
import type { EpisodeEntry } from '$lib/requests/models/EpisodeEntry.ts';
import { toKnownTime } from '$lib/utils/date/toKnownTime.ts';
import { sortByValue } from '$lib/utils/sort/sortByValue.ts';
import { EPISODES_SORT } from './EPISODES_SORT.ts';

export type EpisodesSort = SortParam<
  (typeof EPISODES_SORT)['sorts'][number]['by']
>;

type SortEpisodesParams = {
  items: ReadonlyArray<EpisodeEntry>;
  sort: EpisodesSort;
};

function toSortValue(
  episode: EpisodeEntry,
  by: EpisodesSort['by'],
): number | null {
  if (by === 'number') return episode.number;
  if (by === 'rating') return episode.rating ?? null;
  if (by === 'votes') return episode.votes ?? null;

  return toKnownTime(episode.airDate);
}

export function sortEpisodes(
  { items, sort }: SortEpisodesParams,
): ReadonlyArray<EpisodeEntry> {
  return sortByValue({
    items,
    sort,
    valueOf: toSortValue,
    tieOf: ({ number }) => number,
  });
}
