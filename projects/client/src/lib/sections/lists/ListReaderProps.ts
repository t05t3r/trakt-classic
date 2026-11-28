import type { Observable } from 'rxjs';
import type { Snippet } from 'svelte';

// A reading with the key of the values its read was made for.
export type ListReading<R> = Readonly<{ reading: R | undefined; key: string }>;

export type ListReaderProps<V, R> = {
  // A change by JSON starts a new read; undefined reads nothing.
  values: V | undefined;
  // Runs once per values, so it may build a hook over fixed options.
  read: (values: V) => Observable<R>;
  // The latest reading with its own read's key, and the key the live values give.
  children: Snippet<[ListReading<R> | undefined, string]>;
};
