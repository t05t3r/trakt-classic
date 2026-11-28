<script lang="ts" generics="V, R">
  import {
    BehaviorSubject,
    EMPTY,
    identity,
    map,
    type Observable,
    of,
    switchMap,
  } from 'rxjs';
  import ReadOnce from './_internal/ReadOnce.svelte';
  import type { ListReaderProps, ListReading } from './ListReaderProps.ts';

  const { values, read, children }: ListReaderProps<V, R> = $props();

  const latest = new BehaviorSubject<Observable<ListReading<R>>>(EMPTY);
  const reading = latest.pipe(switchMap(identity));

  // JSON.stringify gives undefined for undefined values, which the key's type hides.
  const key = $derived(JSON.stringify(values) ?? '');

  const readCurrent = (current: V | undefined): Observable<R | undefined> =>
    current === undefined ? of(undefined) : read(current);

  // Each reading carries its read's key, since the live key moves on before a new read emits.
  const readKeyed = (current: V | undefined, readKey: string) =>
    readCurrent(current).pipe(map((next) => ({ reading: next, key: readKey })));
</script>

{#key key}
  <ReadOnce
    read={() => readKeyed(values, key)}
    onread={(next) => latest.next(next)}
  />
{/key}

{@render children($reading, key)}
