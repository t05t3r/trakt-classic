import type { useHiddenSeasons } from '$lib/features/media-actions/stores/useHiddenSeasons.ts';
import type { useListedSeasons } from '$lib/features/progress/stores/useListedSeasons.ts';
import type { SeasonRef } from '$lib/requests/models/ShowProgressDetail.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import type { SeasonExpansion } from './toggleSeasonExpansion.ts';

type ListedSeasons = ReturnType<typeof useListedSeasons>;

export type SeasonsListProps = {
  show: ShowEntry;
  describedBy?: string;
  canHide: boolean;
  expansion: SeasonExpansion;
  onexpansion: (next: SeasonExpansion) => void;
  // The box's listing, read only while the box is open.
  seasons: ListedSeasons['seasons'];
  hiddenRead: ListedSeasons['hiddenRead'];
  isUpdating: boolean;
  onhide: (
    press: {
      seasons: ReadonlyArray<SeasonRef>;
      // The pressed menu's, which leaves when its own season is hidden.
      trigger: HTMLElement | undefined;
    },
  ) => void;
  onunhide: ReturnType<typeof useHiddenSeasons>['unhide'];
};
