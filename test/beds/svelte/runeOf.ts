import type { Observable } from 'rxjs';
import { fromStore, readable } from 'svelte/store';

// Read as a rune, as a component reads a store under its `$` name.
export function runeOf<T>(source: Observable<T>): { readonly current: T | undefined } {
  return fromStore(
    readable<T | undefined>(undefined, (set) => {
      const subscription = source.subscribe(set);
      return () => subscription.unsubscribe();
    }),
  );
}
