import type { ListedSeason } from '$lib/features/progress/stores/useListedSeasons.ts';
import type { SeasonRef } from '$lib/requests/models/ShowProgressDetail.ts';
import type { SeasonsListProps } from './SeasonsListProps.ts';

export type SeasonMenuProps = {
  number: number;
  isHidden: boolean;
  hides: ListedSeason['hides'];
  // A hide or unhide of any of the show's seasons is saving.
  isUpdating: boolean;
  onhide: SeasonsListProps['onhide'];
  onunhide: (seasons: ReadonlyArray<SeasonRef>) => unknown;
};
