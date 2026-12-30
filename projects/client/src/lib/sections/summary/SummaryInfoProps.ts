import type { Snippet } from 'svelte';
import type { InfoSection } from './InfoSection.ts';

export type SummaryInfoProps = {
  // Fills the sidebar's poster frame.
  art: Snippet;
  // Under the sidebar's entries.
  aside?: Snippet;
  // Ahead of the sections in the column, with no entry in the sidebar.
  intro?: Snippet;
  sections: ReadonlyArray<InfoSection>;
  switcher?: Snippet;
  // The current section, given in place of the one the scroll reaches; null marks none.
  activeId?: string | null;
  // A toolbar above the grid, its row lined up with the info column.
  band?: Snippet;
};
