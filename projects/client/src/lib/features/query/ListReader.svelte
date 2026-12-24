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
  import type { ListReaderProps } from './ListReaderProps.ts';
  import { valuesKey } from './valuesKey.ts';

  const { values, read, children }: ListReaderProps<V, R> = $props();

  type ListReading = Readonly<{ reading: R | undefined; key: string }>;

  const latest = new BehaviorSubject<Observable<ListReading>>(EMPTY);
  const reading = latest.pipe(switchMap(identity));

  const key = $derived(valuesKey(values));

  const readCurrent = (current: V | undefined): Observable<R | undefined> =>
    current === undefined ? of(undefined) : read(current);

  // Each reading carries its read's key, since the live key moves on before a new read emits.
  const readKeyed = (current: V | undefined, readKey: string) =>
    readCurrent(current).pipe(map((next) => ({ reading: next, key: readKey })));

  const live = $derived($reading?.key === key ? $reading.reading : undefined);
</script>

{#key key}
  <ReadOnce
    read={() => readKeyed(values, key)}
    onread={(next) => latest.next(next)}
  />
{/key}

{@render children(live, key)}
