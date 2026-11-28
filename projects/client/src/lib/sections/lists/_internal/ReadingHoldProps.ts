import type { ListItemsSectionReading } from '$lib/sections/lists/ListItemsSectionProps.ts';
import type { ListReading } from '$lib/sections/lists/ListReaderProps.ts';
import type { Snippet } from 'svelte';
import type { HeldReading } from './holdShownReading.ts';

export type ReadingHoldProps<V, R extends ListItemsSectionReading<unknown>> = {
  // What the reader handed out, which may still be the reading of the values before.
  read: ListReading<R> | undefined;
  values: V;
  key: string;
  children: Snippet<[HeldReading<V, R>]>;
};
