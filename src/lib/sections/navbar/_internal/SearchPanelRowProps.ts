import type { SearchSuggestion } from '$lib/features/search/SearchSuggestion.ts';
import type { PanelTargetProps } from './PanelTarget.ts';

export type SearchPanelRowProps = {
  row: SearchSuggestion;
  target: PanelTargetProps;
  // Told of every way of opening the row but the browser's context menu.
  onopen?: () => void;
};
