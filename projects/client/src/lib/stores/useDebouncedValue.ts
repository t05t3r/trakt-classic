import { debounceAfterFirst } from '$lib/utils/store/debounceAfterFirst.ts';
import { distinctUntilChanged, Subject } from 'rxjs';

export function useDebouncedValue<T>(delay: number) {
  const value = new Subject<T | Nil>();

  const debounced = value.pipe(
    debounceAfterFirst(delay),
    distinctUntilChanged(),
  );

  return {
    subscribe: debounced.subscribe.bind(debounced),
    set: value.next.bind(value),
  };
}
