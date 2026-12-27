import type { Snippet } from 'svelte';
import type { ToolbarHost } from './ToolbarHost.ts';

type PinnedControl = {
  control: Snippet;
  // The side of the phone row it keeps: before the stats, or first in the end block.
  phoneSide: 'start' | 'end';
};

export type SubnavToolbarProps<S> = {
  host?: ToolbarHost;
  // Without it, there is no gear and no panel.
  start?: Snippet;
  // Never behind the gear: last in the start block on wider screens, in the row on phones.
  pinned?: PinnedControl;
  // Every figure the stats show, undefined until all are known, so the stats appear at once.
  figures?: S;
  stats?: Snippet<[S]>;
  // Renders only with a start, which it joins in the panel that the gear opens on phones.
  options?: Snippet;
  end?: Snippet;
};
