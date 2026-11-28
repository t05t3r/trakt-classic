import type { Snippet } from 'svelte';

export type ToolbarFilterBandProps<T> = {
  // The filter the band names and clears; none, no band.
  filter: T | null;
  toolbar: Snippet;
  band: Snippet<[T]>;
};
