import type { SearchType } from '$lib/requests/models/SearchType.ts';
import type SidenavFrame from '$lib/sections/sidenav/SidenavFrame.svelte';
import type { ComponentProps } from 'svelte';

export type SearchFrameProps =
  & {
    type: SearchType;
    // The term on screen, empty for none.
    query: string;
    // How many results the term has; unknown or 0 shows no count.
    count?: number;
    onTypeChange: (type: SearchType) => void;
    // Called on Enter with the field's text as it stands.
    onQueryChange: (term: string) => void;
  }
  & Omit<
    ComponentProps<typeof SidenavFrame>,
    'title' | 'titleMenu' | 'description' | 'nav'
  >;
