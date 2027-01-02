import { settledReading } from '$lib/features/query/settledReading.ts';
import type {
  SuggestionsReading,
  SuggestionsValues,
} from '$lib/features/search/stores/useSearchSuggestions.ts';
import type { ShownReading } from '$lib/sections/lists/holdShownReading.ts';
import type { LiveReading } from '$lib/sections/lists/LiveReading.ts';

export type HeldSuggestions =
  & Omit<ShownReading<SuggestionsValues, SuggestionsReading>, 'key'>
  & Readonly<{
    // A later read is on its way while the last reading stays.
    pending: boolean;
    // The key of the last reading whose every section landed, whether or not it still shows.
    landedKey: string | undefined;
  }>;

// A failed section is not kept, or its own retry would show no loading, nor is a reading that
// shows nothing: only the results have a line for no row.
const isKeepable = (reading: SuggestionsReading) =>
  reading.every(({ status }) =>
    status.kind === 'ready' || status.kind === 'empty'
  ) &&
  reading.some(({ source, status }) =>
    source === 'results' || status.kind === 'ready'
  );

// The last reading stays, with its own type and term, until every live section has landed.
export function holdSuggestions(
  before: HeldSuggestions | undefined,
  { live, values, key }: LiveReading<SuggestionsValues, SuggestionsReading>,
): HeldSuggestions {
  const hasLanded = live?.every((section) => settledReading(section));

  if (!hasLanded && before?.reading && isKeepable(before.reading)) {
    return { ...before, pending: true };
  }

  return {
    reading: live,
    values,
    pending: false,
    landedKey: hasLanded ? key : before?.landedKey,
  };
}
