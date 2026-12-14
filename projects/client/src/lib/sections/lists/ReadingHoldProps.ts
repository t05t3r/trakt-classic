import type { Snippet } from 'svelte';
import type { LiveReading } from './LiveReading.ts';

export type ReadingHoldProps<V, R, H> =
  & LiveReading<V, R>
  & {
    // Folds the live reading into what the call before it gave.
    hold: (before: H | undefined, reading: LiveReading<V, R>) => H;
    children: Snippet<[H]>;
  };
