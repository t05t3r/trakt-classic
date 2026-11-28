import type { ListedSeason } from '$lib/features/progress/stores/useListedSeasons.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import type { Snippet } from 'svelte';

export type SeasonRowProps = {
  row: ListedSeason;
  show: ShowEntry;
  isExpanded: boolean;
  // The id of the season's episodes list, which the toggle opens and closes.
  controls: string;
  ontoggle: () => void;
  // Drawn after the season's label.
  menu?: Snippet;
};
