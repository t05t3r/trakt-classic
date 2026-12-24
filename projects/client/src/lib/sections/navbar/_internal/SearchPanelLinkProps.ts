import type { SearchLink } from '$lib/features/search/toSearchLink.ts';
import type { Snippet } from 'svelte';
import type { PanelTargetProps } from './PanelTarget.ts';

export type SearchPanelLinkProps = {
  link: SearchLink;
  target: PanelTargetProps;
  // Muted, after the label.
  detail?: string;
  glyph: Snippet;
  // Its text ends in a space, since one on its own is dropped from the link's name.
  children: Snippet;
  // A control of its own beside the link, at the row's end.
  action?: Snippet;
};
