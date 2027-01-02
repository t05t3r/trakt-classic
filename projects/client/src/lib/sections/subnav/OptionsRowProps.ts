import type { Snippet } from 'svelte';

type PinnedControl = {
  control: Snippet;
  // The side of the folded row it keeps: before the stats, or first in the end block.
  foldedSide: 'start' | 'end';
};

export type OptionsRowProps = {
  // The width up to which the gear's panel holds the start and the options.
  foldAt: 'mobile' | 'tabletSmallAndBelow';
  // An Escape from a focused element outside it leaves the panel open; the row by default.
  escapeScope?: HTMLElement;
  // Without it, there is no gear and no panel.
  start?: Snippet;
  // Never behind the gear: last in the start block, or in the row itself once folded.
  pinned?: PinnedControl;
  // Handed whether the row is folded.
  stats?: Snippet<[isFolded: boolean]>;
  // Renders only with a start, which it joins in the panel that the gear opens once folded.
  options?: Snippet;
  end?: Snippet;
};
