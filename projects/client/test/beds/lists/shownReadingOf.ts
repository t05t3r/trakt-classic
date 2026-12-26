import { valuesKey } from '$lib/features/query/valuesKey.ts';
import type { ShownReading } from '$lib/sections/lists/holdShownReading.ts';

// The reading a page shows, under the key of the values it was read for.
export const shownReadingOf = <V, R>(
  reading: R | undefined,
  values: V,
): ShownReading<V, R> => ({ reading, values, key: valuesKey(values) });
