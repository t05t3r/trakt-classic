import type { LiveReading } from '$lib/sections/lists/LiveReading.ts';
import { valuesKey } from '$lib/sections/lists/valuesKey.ts';

// The live values' own reading, under their key.
export function liveReadingOf<V, R>(
  reading: R | undefined,
  values: V,
): LiveReading<V, R> {
  return { live: reading, values, key: valuesKey(values) };
}
