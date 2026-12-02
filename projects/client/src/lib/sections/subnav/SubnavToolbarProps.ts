import type { Snippet } from 'svelte';
import type { ToolbarHost } from './ToolbarHost.ts';

export type SubnavToolbarProps<S> = {
  host?: ToolbarHost;
  // Without it, there is no gear and no panel.
  start?: Snippet;
  // Every figure the stats show, undefined until all are known, so the stats appear at once.
  figures: S | undefined;
  stats: Snippet<[S]>;
  // Renders only with a start, which it joins in the panel that the gear opens on phones.
  options?: Snippet;
  end?: Snippet;
};
