import type { SuggestionsSection } from '$lib/features/search/stores/useSearchSuggestions.ts';
import type { SearchLink } from '$lib/features/search/toSearchLink.ts';
import type { PanelTarget } from './PanelTarget.ts';
import type { SearchPanelRowProps } from './SearchPanelRowProps.ts';

export type SearchPanelViewAll =
  & SearchLink
  & Readonly<{
    // Its place in the highlight.
    key: string;
    // May hold one <b> segment.
    label: string;
    detail?: string;
  }>;

export type SearchPanelSectionProps =
  & Pick<SuggestionsSection, 'status'>
  & Pick<SearchPanelRowProps, 'onopen'>
  & {
    heading: string;
    viewAll?: SearchPanelViewAll;
    target: PanelTarget;
    // Takes the focus a pressed Retry drops.
    field?: HTMLElement;
  };
