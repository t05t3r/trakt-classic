import { map, type MonoTypeOperatorFunction, of, switchMap, timer } from 'rxjs';

export function debounceAfterFirst<T>(
  delay: number,
): MonoTypeOperatorFunction<T> {
  return switchMap((value, index) =>
    index === 0 ? of(value) : timer(delay).pipe(map(() => value))
  );
}
