import type { Observable } from 'rxjs';
import type { Snippet } from 'svelte';

export type ListReaderProps<V, R> = {
  // A change by JSON starts a new read; undefined reads nothing.
  values: V | undefined;
  // Runs once per values, so it may build a hook over fixed options.
  read: (values: V) => Observable<R>;
  // The live values' own reading, undefined until it lands, and their key.
  children: Snippet<[R | undefined, string]>;
};
