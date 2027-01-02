import type { Snippet } from 'svelte';

export type PosterStackProps<T> = {
  items: ReadonlyArray<T>;
  key: (item: T) => string;
  poster: Snippet<[T]>;
  // The list's item count: 0 draws the empty box, and any other count stripes
  // the slots the posters leave; unset, the posters show alone.
  count?: number;
};
