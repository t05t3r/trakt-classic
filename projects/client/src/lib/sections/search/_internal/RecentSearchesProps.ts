import type { SearchType } from '$lib/requests/models/SearchType.ts';

export type RecentSearchesProps = {
  // The search on screen, which its row marks.
  type: SearchType;
  query: string;
  // Takes the focus once the last search is removed.
  field: HTMLElement | undefined;
};
